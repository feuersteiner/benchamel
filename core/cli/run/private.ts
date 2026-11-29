import { $ } from 'bun';
import { exists } from '../add.ts';

// Makes private/ a local Git repo on the run's branch, with the private repo as its origin, and
// records it as a submodule in the enclosing repo's .gitmodules. Nothing is fetched, committed
// or pushed: the gitlink appears once the owner commits inside private/ and adds it.
const create = async (bench: string, dir: string, branch: string) => {
	const url = process.env.BENCHAMEL_PRIVATE_REPO;
	if (!url)
		throw new Error('Set BENCHAMEL_PRIVATE_REPO to the URL of the private runs repository.');
	await $`git init -q -b ${branch} ${dir}`;
	await $`git -C ${dir} remote add origin ${url}`;
	const top = await $`git -C ${bench} rev-parse --show-toplevel`.quiet().nothrow();
	const root = top.text().trim();
	if (top.exitCode !== 0 || !dir.startsWith(`${root}/`)) return;
	const path = dir.slice(root.length + 1);
	for (const [key, value] of [
		['path', path],
		['url', url],
		['branch', branch]
	])
		await $`git -C ${root} config -f .gitmodules submodule.${path}.${key} ${value}`;
};

// Gets private/ ready for a run's outputs, clearing the previous run's.
export const preparePrivate = async (bench: string, dir: string, branch: string) => {
	if (!(await exists(`${dir}/.git`))) await create(bench, dir, branch);
	const current = (await $`git -C ${dir} branch --show-current`.text()).trim();
	if (current !== branch) throw new Error(`${dir} is on branch ${current}, not ${branch}.`);
	await $`rm -rf ${dir}/workdir.zip ${dir}/turns.jsonl ${dir}/output`;
};
