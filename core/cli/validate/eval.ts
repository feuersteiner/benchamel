import { exists } from '../add.ts';

export const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(\r?\n|$)/;

export const parseYaml = (text: string): Record<string, unknown> | null => {
	try {
		const data = Bun.YAML.parse(text);
		return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
	} catch {
		return null;
	}
};

const checkTask = async (dir: string) => {
	const file = Bun.file(`${dir}/task.md`);
	if (!(await file.exists())) return ['task.md is missing.'];
	const match = FRONTMATTER.exec(await file.text());
	const data = match?.[1] === undefined ? null : parseYaml(match[1]);
	if (!data) return ['task.md has no YAML frontmatter between --- lines.'];
	const errors: string[] = [];
	const { tags, rating } = data;
	if (!Array.isArray(tags) || tags.length === 0 || !tags.every((tag) => typeof tag === 'string'))
		errors.push('task.md needs tags, a list of words, like tags: [bugfix, support].');
	if (typeof rating !== 'number' || ![1, 2, 3].includes(rating))
		errors.push(`task.md needs a rating of 1, 2 or 3, not ${JSON.stringify(rating)}.`);
	return errors;
};

const checkOrgFile = async (path: string, name: string) => {
	let items: unknown;
	try {
		items = await Bun.file(path).json();
	} catch (error) {
		return [`org/${name} does not parse: ${error instanceof Error ? error.message : error}`];
	}
	if (!Array.isArray(items)) return [`org/${name} must hold a JSON array of items.`];
	const errors: string[] = [];
	const seen = new Set<unknown>();
	items.forEach((item, index) => {
		const id: unknown = item?.id;
		if (typeof id !== 'string' && typeof id !== 'number')
			errors.push(`org/${name} item ${index} has no id.`);
		else if (seen.has(id))
			errors.push(`org/${name} has the id ${JSON.stringify(id)} more than once.`);
		seen.add(id);
	});
	return errors;
};

export const checkEval = async (dir: string) => {
	const errors = await checkTask(dir);
	if (!(await Bun.file(`${dir}/judge.md`).exists())) errors.push('judge.md is missing.');
	if (!(await exists(`${dir}/base`))) errors.push('base/ is missing.');
	const org = `${dir}/org`;
	if (!(await exists(org))) return [...errors, 'org/ is missing.'];
	for await (const name of new Bun.Glob('*.json').scan({ cwd: org }))
		errors.push(...(await checkOrgFile(`${org}/${name}`, name)));
	return errors;
};
