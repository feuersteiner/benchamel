import { checkJudge } from './shape.ts';
import { exists } from '../../add.ts';

// Each org app's resource names, from org/<app>/app.json.
const orgApps = async (dir: string) => {
	const apps: Record<string, string[]> = {};
	if (!(await exists(`${dir}/org`))) return apps;
	for (const path of new Bun.Glob('*/app.json').scanSync(`${dir}/org`)) {
		const app = await Bun.file(`${dir}/org/${path}`)
			.json()
			.catch(() => ({}));
		apps[path.split('/')[0]!] = Object.keys(app?.resources ?? {});
	}
	return apps;
};

// judge.yaml parses and follows the judge's schema, and its selections name real org resources.
export const checkJudgeFile = async (dir: string) => {
	const file = Bun.file(`${dir}/judge.yaml`);
	if (!(await file.exists())) return ['judge.yaml is missing.'];
	let judge: unknown;
	try {
		judge = Bun.YAML.parse(await file.text());
	} catch (error) {
		return [`judge.yaml does not parse: ${error instanceof Error ? error.message : error}`];
	}
	return checkJudge(judge, await orgApps(dir)).map((error) => `${error}.`);
};
