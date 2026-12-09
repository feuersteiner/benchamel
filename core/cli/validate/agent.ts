import { compileTarget } from '../run/compile/index.ts';
import { envValue } from '../run/preflight.ts';
import { build } from './build.ts';

export const checkAgent = async (bench: string, id: string, evalId: string | undefined) => {
	const file = Bun.file(`${bench}/agents/${id}/Dockerfile`);
	if (!(await file.exists())) return ['Dockerfile is missing.'];
	const dockerfile = await file.text();
	const first = dockerfile
		.split('\n')
		.map((line) => line.trim())
		.find((line) => line && !line.startsWith('#'));
	const errors: string[] = [];
	if (!/^FROM\s+benchamel(\s|$)/i.test(first ?? ''))
		errors.push('The Dockerfile must start with FROM benchamel.');
	for (const name of ['AGENT', 'MODEL'])
		if (!envValue(dockerfile, name)) errors.push(`The Dockerfile must set ${name} with ENV.`);
	await compileTarget(`${bench}/agents/${id}`).catch((error: Error) => errors.push(error.message));
	if (errors.length === 0) return build(bench, id, evalId);
	console.error('Skipped the build until the checks below pass.');
	return errors;
};
