import { command } from 'clinguini';
import { exists, target } from '../add.ts';
import { collect } from './collect.ts';
import { cleanly, compose, follow, projectName } from './compose.ts';
import { checkRunEnv } from './preflight.ts';
import { loadPricing, priceFor } from './pricing.ts';
import { preparePrivate } from './private.ts';
import { imageModel, summarise } from './result.ts';

const FRONTMATTER = /^---\r?\n[\s\S]*?\r?\n---(\r?\n|$)/;

// Finds an agent and an eval in the bench and the run folder they share.
export const runDirs = async (agentId: string | undefined, evalId: string | undefined) => {
	const bench = process.cwd();
	const agent = target(bench, 'agent', agentId).dir;
	const evalDir = target(bench, 'eval', evalId).dir;
	for (const dir of [agent, evalDir])
		if (!(await exists(dir))) throw new Error(`${dir} does not exist.`);
	const env = {
		AGENT_DIR: agent,
		EVAL_DIR: evalDir,
		RUN_DIR: `${bench}/runs/${agentId}/${evalId}`
	};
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
		const dir = `${env.RUN_DIR}/private`;
		await checkRunEnv(env.AGENT_DIR, dir);
		const task = await Bun.file(`${env.EVAL_DIR}/task.md`).text();
		const prices = await loadPricing();
		await preparePrivate(bench, dir, `${agentId}/${evalId}`);
		const image = `benchamel/${agentId}:${evalId}`;
		const project = compose(projectName('run', agentId, evalId), {
			...env,
			AGENT_IMAGE: image,
			TASK_TEXT: task.replace(FRONTMATTER, '').trim() + '\n'
		});
		await cleanly(project.down, async () => {
			await project.run(['build', 'agent']);
			priceFor(prices, await imageModel(image));
			await project.run(['up', '-d', '--no-build', 'agent']);
			const agent = await project.id('agent');
			const code = await follow(agent);
			await project.run(['stop', 'org']).quiet();
			await collect(agent, await project.id('org'), dir);
			const result = await summarise(agent, dir, prices);
			await Bun.write(`${env.RUN_DIR}/result.json`, JSON.stringify(result, null, '\t') + '\n');
			console.log(`Saved ${env.RUN_DIR}/result.json and private/`);
			if (code !== 0) throw new Error(`The agent exited with code ${code}.`);
		});
	}
});
