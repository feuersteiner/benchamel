import { checkManifest } from '../../containers/org/data/manifest.ts';
import type { App } from '../../containers/org/types.ts';
import { exists } from '../add.ts';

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
	for (const [index, item] of items.entries()) {
		const id: unknown = item?.id;
		if (!item || typeof item !== 'object' || Array.isArray(item))
			errors.push(`org/${name} item ${index} must be a JSON object.`);
		else if (typeof id !== 'string' && typeof id !== 'number')
			errors.push(`org/${name} item ${index} has no id.`);
		else if (seen.has(id))
			errors.push(`org/${name} has the id ${JSON.stringify(id)} more than once.`);
		seen.add(id);
	}
	return errors;
};

// One app folder: its app.json, and exactly one data file per resource it declares.
const checkApp = async (path: string, id: string) => {
	const manifest = await Bun.file(`${path}/app.json`)
		.json()
		.catch(() => undefined);
	if (manifest === undefined) return [`org/${id}/app.json is missing or does not parse.`];
	const errors = checkManifest(manifest, id);
	if (errors.length) return errors;
	const declared = Object.keys((manifest as App).resources);
	for (const resource of declared)
		if (await exists(`${path}/${resource}.json`))
			errors.push(...(await checkOrgFile(`${path}/${resource}.json`, `${id}/${resource}.json`)));
		else errors.push(`org/${id}/${resource}.json is missing for the resource in app.json.`);
	for await (const file of new Bun.Glob('*').scan({ cwd: path, onlyFiles: false }))
		if (file !== 'app.json' && !declared.includes(file.replace(/\.json$/, '')))
			errors.push(`org/${id}/${file} is not a resource in app.json.`);
	return errors;
};

// org/ holds one folder per app, each with its app.json and one JSON file per resource. An eval
// may have no apps.
export const checkOrg = async (org: string) => {
	if (!(await exists(org))) return [];
	const errors: string[] = [];
	for await (const name of new Bun.Glob('*').scan({ cwd: org, onlyFiles: false })) {
		const path = `${org}/${name}`;
		if ((await Bun.file(path).stat()).isDirectory()) errors.push(...(await checkApp(path, name)));
		else errors.push(`org/${name} must be in an app folder, like org/support/cases.json.`);
	}
	return errors;
};
