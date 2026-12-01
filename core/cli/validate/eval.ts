import { exists } from '../add.ts';
import { checkJudgeFile } from '../judge/schema/index.ts';
import { checkOrg } from './org.ts';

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

export const checkEval = async (dir: string) => {
	const errors = await checkTask(dir);
	errors.push(...(await checkJudgeFile(dir)));
	if (!(await exists(`${dir}/base`))) errors.push('base/ is missing.');
	return [...errors, ...(await checkOrg(`${dir}/org`))];
};
