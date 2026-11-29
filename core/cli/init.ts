import { $ } from 'bun';
import { command } from 'clinguini';
import { absolute, copyTemplate, exists, target } from './add.ts';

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
		console.log(`Set up a bench in ${bench}`);
	}
});
