import { command } from 'clinguini';
import { exists, target } from '../add.ts';
import { checkAgent } from './agent.ts';
import { checkEval } from './eval.ts';

export const validate = command({
	name: 'validate',
	description: 'Check an agent or an eval before a run',
	params: [
		{ name: 'kind', description: 'agent or eval' },
		{ name: 'id', description: 'Its folder name' }
	],
	flags: [
		{
			name: 'eval',
			shortForm: 'e',
			type: 'string',
			description: "Agent only: the eval whose base/ to build with (default: the template's)"
		}
	],
	handler: async ({ params, flags }) => {
		const bench = process.cwd();
		const { kind, dir } = target(bench, params.kind, params.id);
		if (!(await exists(dir))) throw new Error(`${dir} does not exist.`);
		const id = params.id!;
		const evalId = typeof flags.eval === 'string' ? flags.eval : undefined;
		const errors = kind === 'eval' ? await checkEval(dir) : await checkAgent(bench, id, evalId);
		for (const error of errors) console.error(`fail: ${error}`);
		if (errors.length > 0) throw new Error(`${kind} ${id} failed ${errors.length} check(s).`);
		console.log(`${kind} ${id} is valid.`);
	}
});
