import { $ } from 'bun';
import { command } from 'clinguini';
import { cleanly } from '../run/docker/compose.ts';
import { runDirs } from '../run/index.ts';
import { checkJudgeEnv } from '../run/preflight.ts';
import { latestRun, runFolder, writeResult } from '../run/record/private.ts';
import { checkJudgeFile } from './schema/index.ts';
import { evaluate } from './evaluate/index.ts';
import type { Judge } from './types.ts';

export const judge = command({
	name: 'judge',
	description: 'Score the latest finished run of an agent on an eval against its judge.yaml',
	params: [
		{ name: 'agent', description: 'The agent id' },
		{ name: 'eval', description: 'The eval id' }
	],
	handler: async ({ params }) => {
		checkJudgeEnv();
		const { bench, env, agentId, evalId } = await runDirs(params.agent, params.eval);
		const errors = await checkJudgeFile(env.EVAL_DIR);
		if (errors.length > 0) throw new Error(errors.join('\n'));
		const runId = await latestRun(bench, agentId, evalId);
		if (!runId) throw new Error(`Run ${agentId} on ${evalId} first: it has no finished run.`);
		const dir = runFolder(bench, agentId, evalId, runId);
		const spec = Bun.YAML.parse(await Bun.file(`${env.EVAL_DIR}/judge.yaml`).text()) as Judge;
		// The judge works on a copy of the workdir, so the run's own files never change.
		const tmp = (await $`mktemp -d`.text()).trim();
		await cleanly(
			() => $`rm -rf ${tmp}`.then(() => undefined),
			async () => {
				await $`unzip -q ${dir}/workdir.zip -d ${tmp}/workdir`;
				const { score, ...judged } = await evaluate(spec, `${tmp}/workdir`, `${dir}/output`);
				const result = { ...(await Bun.file(`${dir}/result.json`).json()), score, judge: judged };
				await writeResult(bench, agentId, evalId, runId, result);
				console.log(`Scored run ${runId} ${score}/10`);
			}
		);
	}
});
