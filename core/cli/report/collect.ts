import { exists } from '../add.ts';
import { FRONTMATTER, parseYaml } from '../validate/eval.ts';

// One run's result.json, as `run` writes it and `judge` adds the score to, with its eval's tags
// and rating.
export interface Result {
	agent: string;
	eval: string;
	durationMs: number;
	costUsd: number;
	contextTokens: number;
	score?: number;
	tags?: string[];
	rating?: number;
}

export interface AgentSummary {
	agent: string;
	runs: number;
	judged: number;
	meanScore: number | null;
	totalCost: number;
	meanDurationMs: number;
}

// The tags and rating from an eval's task.md frontmatter; either is left out if it is missing.
const evalInfo = async (dir: string) => {
	const text = await Bun.file(`${dir}/task.md`)
		.text()
		.catch(() => '');
	const data = parseYaml(FRONTMATTER.exec(text)?.[1] ?? '') ?? {};
	const tags = Array.isArray(data.tags) ? data.tags.map(String) : undefined;
	const rating = typeof data.rating === 'number' ? data.rating : undefined;
	return { tags, rating };
};

// Every runs/<agent-id>/<eval-id>/result.json in the bench.
export const collectResults = async (bench: string) => {
	const results: Result[] = [];
	const runs = `${bench}/runs`;
	if (!(await exists(runs))) return results;
	for await (const path of new Bun.Glob('*/*/result.json').scan({ cwd: runs })) {
		const [agent, evalId] = path.split('/') as [string, string];
		const data = await Bun.file(`${runs}/${path}`)
			.json()
			.catch(() => null);
		if (typeof data?.durationMs !== 'number' || typeof data.costUsd !== 'number')
			throw new Error(`${runs}/${path} is not a result from \`benchamel run\`.`);
		const { durationMs, costUsd, contextTokens, score } = data;
		results.push({
			agent,
			eval: evalId,
			score: typeof score === 'number' ? score : undefined,
			costUsd,
			durationMs,
			contextTokens: typeof contextTokens === 'number' ? contextTokens : 0,
			...(await evalInfo(`${bench}/evals/${evalId}`))
		});
	}
	return results.sort((a, b) => a.agent.localeCompare(b.agent) || a.eval.localeCompare(b.eval));
};

const mean = (values: number[]) =>
	values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;

// Per agent, sorted by id: every run counts for cost and duration, judged runs for the score.
export const summarise = (results: Result[]): AgentSummary[] =>
	[...new Set(results.map((result) => result.agent))].map((agent) => {
		const runs = results.filter((result) => result.agent === agent);
		const scores = runs.flatMap((run) => (run.score === undefined ? [] : [run.score]));
		return {
			agent,
			runs: runs.length,
			judged: scores.length,
			meanScore: mean(scores),
			totalCost: runs.reduce((sum, run) => sum + run.costUsd, 0),
			meanDurationMs: mean(runs.map((run) => run.durationMs)) ?? 0
		};
	});
