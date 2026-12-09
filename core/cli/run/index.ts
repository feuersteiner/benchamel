import { command } from 'clinguini';
import { exists, target } from '../add.ts';
import { compile, compileTarget } from './compile/index.ts';
import type { RunDirs } from './compile/types.ts';
import { collect } from './docker/collect.ts';
import { cleanly, compose, emptyDir, projectName, skillsDir } from './docker/compose.ts';
import { session } from './docker/session.ts';
import { checkRunEnv } from './preflight.ts';
import { loadPricing } from './record/pricing.ts';
import {
	claimRunFolder,
	newRunId,
	preparePrivate,
	privateRoot,
	runFolder,
	writeResult
} from './record/private.ts';
import { summarise } from './record/result.ts';

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(\r?\n|$)/;

// Finds an agent and an eval in the bench.
export const runDirs = async (
	agentId: string | undefined,
	evalId: string | undefined
): Promise<RunDirs> => {
	const bench = process.cwd();
	const agent = target(bench, 'agent', agentId).dir;
	const evalDir = target(bench, 'eval', evalId).dir;
	for (const dir of [agent, evalDir])
		if (!(await exists(dir))) throw new Error(`${dir} does not exist.`);
	const env = { AGENT_DIR: agent, EVAL_DIR: evalDir, SKILLS_DIR: await skillsDir(evalDir) };
	return { bench, env, agentId: agentId!, evalId: evalId! };
};

export const run = command({
	name: 'run',
	description: 'Run an agent on an eval, after compiling its compile.md for the eval once',
	params: [
		{ name: 'agent', description: 'The agent id' },
		{ name: 'eval', description: 'The eval id' }
	],
	handler: async ({ params }) => {
		const dirs = await runDirs(params.agent, params.eval);
		const { bench, env, agentId, evalId } = dirs;
		await checkRunEnv(env.AGENT_DIR, privateRoot(bench));
		const compiledDir = await compileTarget(env.AGENT_DIR);
		const task = await Bun.file(`${env.EVAL_DIR}/task.md`).text();
		const prices = await loadPricing();
		await preparePrivate(bench);
		const compiled = compiledDir ? await compile(dirs, compiledDir, prices) : undefined;
		const runId = newRunId();
		const dir = runFolder(bench, agentId, evalId, runId);
		const image = `benchamel/${agentId}:${evalId}`;
		const project = compose(projectName('run', agentId, evalId), {
			...env,
			COMPILED_DIR: compiled?.files ?? emptyDir,
			AGENT_IMAGE: image,
			TASK_TEXT: task.replace(FRONTMATTER, '').trim() + '\n'
		});
		await cleanly(project.down, async () => {
			const claim = () => claimRunFolder(dir);
			const { agent, org, code } = await session(project, image, prices, claim);
			await collect(agent, org, dir);
			// A failed run keeps its outputs but gets no result.json, so it never counts as the latest.
			if (code !== 0)
				throw new Error(`The agent exited with code ${code}. Its outputs are in ${dir}.`);
			const summary = await summarise(agent, dir, prices);
			const run = { agent: agentId, eval: evalId, run: runId, ...summary };
			// The compile's cost is reported apart, not added to the run's.
			await writeResult(bench, agentId, evalId, runId, { ...run, compile: compiled?.summary });
			console.log(`Saved run ${runId} in ${dir}`);
		});
	}
});
