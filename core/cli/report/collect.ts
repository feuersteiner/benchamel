import { exists } from '../add.ts';
import { FRONTMATTER, parseYaml } from '../validate/eval.ts';

// One run's result.json, as `run` writes it and `judge` adds the score to, with its eval's tags
// and rating.
export interface Result {
	agent: string;
	eval: string;
	run: string;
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

// The latest run of each agent on each eval, from the result copies in runs/results/. The agent,
// eval and run come from the JSON, since ids have hyphens and the file name cannot be split.
export const collectResults = async (bench: string) => {
	const latest = new Map<string, Result>();
	const dir = `${bench}/runs/results`;
	if (!(await exists(dir))) return [];
	for await (const name of new Bun.Glob('*.json').scan({ cwd: dir })) {
		const data = await Bun.file(`${dir}/${name}`)
			.json()
			.catch(() => null);
		const named = ['agent', 'eval', 'run'].every((key) => typeof data?.[key] === 'string');
		if (!named || typeof data.durationMs !== 'number' || typeof data.costUsd !== 'number')
			throw new Error(`${dir}/${name} is not a result from \`benchamel run\`.`);
		const { agent, eval: evalId, run, durationMs, costUsd, contextTokens, score } = data;
		const key = `${agent}\n${evalId}`;
		if ((latest.get(key)?.run ?? '') > run) continue;
		latest.set(key, {
			agent,
			eval: evalId,
			run,
			score: typeof score === 'number' ? score : undefined,
			costUsd,
			durationMs,
			contextTokens: typeof contextTokens === 'number' ? contextTokens : 0,
			...(await evalInfo(`${bench}/evals/${evalId}`))
		});
	}
	return [...latest.values()].sort(
		(a, b) => a.agent.localeCompare(b.agent) || a.eval.localeCompare(b.eval)
	);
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
