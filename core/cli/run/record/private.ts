import { $ } from 'bun';
import { exists } from '../../add.ts';

// runs/private/ is one private Git repo holding every run, at <agent-id>/<eval-id>/<run-id>/.
// runs/results/ holds a public copy of each run's result.json. Nothing in either is ever deleted.
export const privateRoot = (bench: string) => `${bench}/runs/private`;

export const runFolder = (bench: string, agentId: string, evalId: string, runId: string) =>
	`${privateRoot(bench)}/${agentId}/${evalId}/${runId}`;

const pad = (value: number) => String(value).padStart(2, '0');

// A run's id is the minute it started, such as 2026-11-30-14-32, so ids sort by date.
export const newRunId = (now = new Date()) =>
	[now.getFullYear(), now.getMonth() + 1, now.getDate(), now.getHours(), now.getMinutes()]
		.map(pad)
		.join('-');

// Makes runs/private/ a local Git repo with the private repo as its origin, the first time.
// Nothing is committed and the enclosing repo is not touched: the owner adds runs/private/ as a
// submodule and commits it.
export const preparePrivate = async (bench: string) => {
	const root = privateRoot(bench);
	if (await exists(`${root}/.git`)) return;
	await $`git init -q -b main ${root}`;
	await $`git -C ${root} remote add origin ${process.env.BENCHAMEL_PRIVATE_REPO!}`;
};

// Creates a new run's folder, and refuses if a run of the same agent on the same eval started in
// the same minute and already has it.
export const claimRunFolder = async (dir: string) => {
	await $`mkdir -p ${dir.slice(0, dir.lastIndexOf('/'))}`;
	const made = await $`mkdir ${dir}`.quiet().nothrow();
	if (made.exitCode !== 0) throw new Error(`${dir} already exists: a run started this minute.`);
};

// The latest run of an agent on an eval that finished without error: its newest folder with a
// result.json. Run ids start with the year, which keeps out compiled/ and the stale compiled-<date>/.
export const latestRun = async (bench: string, agentId: string, evalId: string) => {
	const dir = `${privateRoot(bench)}/${agentId}/${evalId}`;
	if (!(await exists(dir))) return undefined;
	const ids: string[] = [];
	for await (const path of new Bun.Glob('[0-9]*/result.json').scan({ cwd: dir }))
		ids.push(path.split('/')[0]!);
	return ids.sort().at(-1);
};

// Writes a run's result.json in its folder and copies it to runs/results/ for the public repo.
export const writeResult = async (
	bench: string,
	agentId: string,
	evalId: string,
	runId: string,
	result: object
) => {
	const text = JSON.stringify(result, null, '\t') + '\n';
	await Bun.write(`${runFolder(bench, agentId, evalId, runId)}/result.json`, text);
	await Bun.write(`${bench}/runs/results/${agentId}-${evalId}-${runId}.json`, text);
};
