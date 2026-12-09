import { $ } from 'bun';
import { exists } from '../../add.ts';
import { newRunId } from '../record/private.ts';
import type { RunDirs } from './types.ts';

// A sha256 over what a compile reads: the agent's compile.md and every file in the eval's skills/.
export const inputHash = async ({ AGENT_DIR, EVAL_DIR }: RunDirs['env']) => {
	const hasher = new Bun.CryptoHasher('sha256');
	hasher.update(await Bun.file(`${AGENT_DIR}/compile.md`).bytes());
	const skills = `${EVAL_DIR}/skills`;
	if (!(await exists(skills))) return hasher.digest('hex');
	const files = await Array.fromAsync(new Bun.Glob('**/*').scan({ cwd: skills, dot: true }));
	for (const file of files.sort()) {
		hasher.update(`\0skills/${file}\0`);
		hasher.update(await Bun.file(`${skills}/${file}`).bytes());
	}
	return hasher.digest('hex');
};

// Moves a stale compile to compiled-<the date of its result.json>, beside it. Nothing is deleted.
export const setAside = async (dir: string) => {
	const date = new Date(Bun.file(`${dir}/result.json`).lastModified);
	const aside = `${dir}-${newRunId(date)}`;
	if (await exists(aside)) throw new Error(`Cannot set the stale ${dir} aside: ${aside} exists.`);
	await $`mv ${dir} ${aside}`;
	console.log(`compile.md or the eval's skills/ changed, so the old compile moved to ${aside}.`);
};
