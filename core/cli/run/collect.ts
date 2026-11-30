import { $ } from 'bun';

// Copies a finished run out of its containers into its folder: the workdir zipped, the turns,
// and everything the org APIs saved, .latency.json included.
export const collect = async (agent: string, org: string, dir: string) => {
	const tmp = (await $`mktemp -d`.text()).trim();
	try {
		await $`docker cp ${agent}:/workdir ${tmp}/workdir`.quiet();
		await $`zip -qr ${dir}/workdir.zip .`.cwd(`${tmp}/workdir`);
	} finally {
		await $`rm -rf ${tmp}`;
	}
	const turns = await $`docker cp ${agent}:/turns.jsonl ${dir}/turns.jsonl`.quiet().nothrow();
	if (turns.exitCode !== 0) console.error('The agent left no /turns.jsonl.');
	await $`docker cp ${org}:/output ${dir}/output`.quiet();
};
