import { exists } from '../add.ts';
import { FRONTMATTER, parseYaml } from '../validate/eval.ts';
import type { Result } from './types.ts';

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
