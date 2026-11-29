import { $ } from 'bun';
import { command } from 'clinguini';
import { exists } from './add.ts';
import { cleanly, compose, follow, projectName } from './run/compose.ts';
import { runDirs } from './run/index.ts';
import { checkJudgeEnv } from './run/preflight.ts';

export const judge = command({
	name: 'judge',
	description: 'Score a finished run with the judge',
	params: [
		{ name: 'agent', description: 'The agent id' },
		{ name: 'eval', description: 'The eval id' }
	],
	handler: async ({ params }) => {
		await checkJudgeEnv();
		const { env, agentId, evalId } = await runDirs(params.agent, params.eval);
		const resultFile = `${env.RUN_DIR}/result.json`;
		if (!(await exists(resultFile)) || !(await exists(`${env.RUN_DIR}/private`)))
			throw new Error(`Run ${agentId} on ${evalId} first: ${env.RUN_DIR} has no result.`);
		const project = compose(projectName('judge', agentId, evalId), env);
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
			const result = { ...(await Bun.file(resultFile).json()), score };
			await Bun.write(resultFile, JSON.stringify(result, null, '\t') + '\n');
			console.log(`Scored ${score}/10 in ${resultFile}`);
		});
	}
});
