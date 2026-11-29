import { $ } from 'bun';
import { command } from 'clinguini';
import { absolute, copyTemplate, exists, target, templates } from './add.ts';

const starters = [
	['agent', 'opencode-terra'],
	['eval', 'discount-code']
] as const;

export const init = command({
	name: 'init',
	description: 'Set up a bench with one starter agent and one starter eval',
	params: [{ name: 'dir', optional: true, description: 'Where to set it up (default: here)' }],
	handler: async ({ params }) => {
		const bench = absolute(params.dir ?? '.');
		const targets = starters.map(([kind, id]) => target(bench, kind, id));
		for (const { dir } of targets) if (await exists(dir)) throw new Error(`${dir} already exists.`);
		for (const { kind, dir } of targets) await copyTemplate(kind, dir);
		await $`mkdir -p ${bench}/runs`;
		// Kept if the bench already has one, so its own example is never replaced.
		const example = `${bench}/.env.example`;
		if (!(await exists(example))) await Bun.write(example, Bun.file(`${templates}/.env.example`));
		console.log(`Set up a bench in ${bench}`);
	}
});
