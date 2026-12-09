import { $ } from 'bun';
import { exists } from '../../add.ts';
import { cleanly, compose, emptyDir, projectName } from '../docker/compose.ts';
import { session } from '../docker/session.ts';
import { summarise } from '../record/result.ts';
import type { Pricing } from '../record/types.ts';
import type { RunDirs } from './types.ts';

const hasFiles = async (dir: string) => {
	for await (const _ of new Bun.Glob('**/*').scan({ cwd: dir, dot: true })) return true;
	return false;
};

// Copies $COMPILED out of the container into a temporary folder, and moves it to files/ only once
// it holds something.
const copyCompiled = async (agent: string, target: string, dir: string) => {
	const tmp = (await $`mktemp -d`.text()).trim();
	try {
		await $`docker cp ${agent}:${target}/. ${tmp}/files`.quiet();
		if (!(await hasFiles(`${tmp}/files`))) throw new Error(`The compile left ${target} empty.`);
		await $`mv ${tmp}/files ${dir}/files`;
	} finally {
		await $`rm -rf ${tmp}`;
	}
};

// Runs compile.md as the task, in an image built with an empty `compiled` context, then copies the
// turns and $COMPILED out. result.json comes last, with the inputs' hash, so a failed compile has
// none and is retried.
export const fresh = async (
	{ env, agentId, evalId }: RunDirs,
	dir: string,
	target: string,
	prices: Map<string, Pricing>,
	inputs: string
) => {
	if (await exists(`${dir}/files`))
		throw new Error(`${dir}/files is left from an unfinished compile. Remove it to compile again.`);
	const image = `benchamel/${agentId}:${evalId}-compile`;
	const task = await Bun.file(`${env.AGENT_DIR}/compile.md`).text();
	const project = compose(projectName('compile', agentId, evalId), {
		...env,
		COMPILED_DIR: emptyDir,
		AGENT_IMAGE: image,
		TASK_TEXT: task.trim() + '\n'
	});
	await cleanly(project.down, async () => {
		const { agent, code } = await session(project, image, prices, () => $`mkdir -p ${dir}`);
		const turns = await $`docker cp ${agent}:/turns.jsonl ${dir}/turns.jsonl`.quiet().nothrow();
		if (turns.exitCode !== 0) console.error('The compile left no /turns.jsonl.');
		if (code !== 0)
			throw new Error(`The compile exited with code ${code}. Its turns are in ${dir}.`);
		const summary = await summarise(agent, dir, prices);
		await copyCompiled(agent, target, dir);
		const result = { agent: agentId, eval: evalId, inputs, ...summary };
		await Bun.write(`${dir}/result.json`, JSON.stringify(result, null, '\t') + '\n');
	});
};
