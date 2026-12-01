import { command } from 'clinguini';
import { exists, target } from '../add.ts';
import { collect } from './docker/collect.ts';
import { cleanly, compose, follow, projectName } from './docker/compose.ts';
import { checkRunEnv } from './preflight.ts';
import { loadPricing, priceFor } from './record/pricing.ts';
import {
	claimRunFolder,
	newRunId,
	preparePrivate,
	privateRoot,
	runFolder,
	writeResult
} from './record/private.ts';
import { imageModel, summarise } from './record/result.ts';

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(\r?\n|$)/;

// Finds an agent and an eval in the bench.
export const runDirs = async (agentId: string | undefined, evalId: string | undefined) => {
	const bench = process.cwd();
	const agent = target(bench, 'agent', agentId).dir;
	const evalDir = target(bench, 'eval', evalId).dir;
	for (const dir of [agent, evalDir])
		if (!(await exists(dir))) throw new Error(`${dir} does not exist.`);
	const env = { AGENT_DIR: agent, EVAL_DIR: evalDir };
	return { bench, env, agentId: agentId!, evalId: evalId! };
};

export const run = command({
	name: 'run',
	description: 'Run an agent on an eval',
	params: [
		{ name: 'agent', description: 'The agent id' },
		{ name: 'eval', description: 'The eval id' }
	],
	handler: async ({ params }) => {
		const { bench, env, agentId, evalId } = await runDirs(params.agent, params.eval);
		await checkRunEnv(env.AGENT_DIR, privateRoot(bench));
		const task = await Bun.file(`${env.EVAL_DIR}/task.md`).text();
		const prices = await loadPricing();
		await preparePrivate(bench);
		const runId = newRunId();
		const dir = runFolder(bench, agentId, evalId, runId);
		const image = `benchamel/${agentId}:${evalId}`;
		const project = compose(projectName('run', agentId, evalId), {
			...env,
			AGENT_IMAGE: image,
			TASK_TEXT: task.replace(FRONTMATTER, '').trim() + '\n'
		});
		await cleanly(project.down, async () => {
			await project.run(['build', 'agent']);
			priceFor(prices, await imageModel(image));
			await claimRunFolder(dir);
			await project.run(['up', '-d', '--no-build', 'agent']);
			const agent = await project.id('agent');
			const code = await follow(agent);
			await project.run(['stop', 'org']).quiet();
			await collect(agent, await project.id('org'), dir);
			// A failed run keeps its outputs but gets no result.json, so it never counts as the latest.
			if (code !== 0)
				throw new Error(`The agent exited with code ${code}. Its outputs are in ${dir}.`);
			const summary = await summarise(agent, dir, prices);
			await writeResult(bench, agentId, evalId, runId, {
				agent: agentId,
				eval: evalId,
				run: runId,
				...summary
			});
			console.log(`Saved run ${runId} in ${dir}`);
		});
	}
});
