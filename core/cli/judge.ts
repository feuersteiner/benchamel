import { $ } from 'bun';
import { command } from 'clinguini';
import { cleanly, compose, follow, projectName } from './run/compose.ts';
import { runDirs } from './run/index.ts';
import { checkJudgeEnv } from './run/preflight.ts';
import { latestRun, runFolder, writeResult } from './run/private.ts';

export const judge = command({
	name: 'judge',
	description: 'Score the latest finished run of an agent on an eval with the judge',
	params: [
		{ name: 'agent', description: 'The agent id' },
		{ name: 'eval', description: 'The eval id' }
	],
	handler: async ({ params }) => {
		await checkJudgeEnv();
		const { bench, env, agentId, evalId } = await runDirs(params.agent, params.eval);
		const runId = await latestRun(bench, agentId, evalId);
		if (!runId) throw new Error(`Run ${agentId} on ${evalId} first: it has no finished run.`);
		const dir = runFolder(bench, agentId, evalId, runId);
		const project = compose(projectName('judge', agentId, evalId), { ...env, RUN_DIR: dir });
		const tmp = (await $`mktemp -d`.text()).trim();
		const cleanup = async () => {
			await project.down();
			await $`rm -rf ${tmp}`;
		};
		await cleanly(cleanup, async () => {
			await project.run(['up', '-d', '--build', 'judge']);
			const judge = await project.id('judge');
			const code = await follow(judge);
			const copied = await $`docker cp ${judge}:/judge/result.json ${tmp}/result.json`
				.quiet()
				.nothrow();
			if (copied.exitCode !== 0) throw new Error(`The judge (exit ${code}) wrote no result.json.`);
			const { score } = await Bun.file(`${tmp}/result.json`).json();
			if (typeof score !== 'number' || score < 0 || score > 10)
				throw new Error(`The judge's score must be a number from 0 to 10, not ${score}.`);
			const result = { ...(await Bun.file(`${dir}/result.json`).json()), score };
			await writeResult(bench, agentId, evalId, runId, result);
			console.log(`Scored run ${runId} ${score}/10`);
		});
	}
});
