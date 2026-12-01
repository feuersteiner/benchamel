import { hasOrg, orgDir, outputDir } from '../config.ts';
import { checkManifest } from './manifest.ts';
import type { App, Item } from '../types.ts';

const postedFile = (key: string) => `${outputDir}/${key}.json`;

export const readJson = async <T>(path: string, fallback: T): Promise<T> => {
	const file = Bun.file(path);
	return (await file.exists()) ? file.json() : fallback;
};

let writes: Promise<unknown> = Promise.resolve();
export const save = (path: string, data: unknown) =>
	(writes = writes.catch(() => {}).then(() => Bun.write(path, JSON.stringify(data, null, 2))));

// Every app in org/, by its folder name, and each resource's items keyed by `<app>/<resource>`:
// the ones in org/<app>/<resource>.json and the ones posted during the run.
export const apps = new Map<string, App>();
const org = new Map<string, Item[]>();
const posted = new Map<string, Item[]>();

for await (const file of hasOrg ? new Bun.Glob('*/app.json').scan({ cwd: orgDir }) : []) {
	const id = file.split('/')[0]!;
	const manifest = await Bun.file(`${orgDir}/${file}`).json();
	const problems = checkManifest(manifest, id);
	if (problems.length) throw new Error(problems.join('\n'));
	apps.set(id, manifest);
	for (const resource of Object.keys((manifest as App).resources)) {
		const key = `${id}/${resource}`;
		const items = await Bun.file(`${orgDir}/${key}.json`).json();
		if (!Array.isArray(items)) throw new Error(`org/${key}.json must hold a JSON array`);
		org.set(key, items);
		posted.set(key, await readJson<Item[]>(postedFile(key), []));
	}
}

// The resource's definition, or undefined when the app has no such resource.
export const resourceOf = (app: string, resource: string) => {
	const resources = apps.get(app)?.resources;
	return resources && Object.hasOwn(resources, resource) ? resources[resource] : undefined;
};

export const all = (key: string) => [...org.get(key)!, ...posted.get(key)!];

export const post = (key: string, item: Item) => {
	posted.get(key)!.push(item);
	return save(postedFile(key), posted.get(key));
};

// Every app with its resources, for the harness to register the apps as connectors.
export const index = () => ({
	apps: [...apps].map(([id, app]) => ({
		id,
		name: app.name,
		description: app.description,
		api: `/${id}/api`,
		mcp: `/${id}/mcp`,
		resources: Object.entries(app.resources).map(([name, resource]) => ({
			name,
			description: resource.description,
			items: all(`${id}/${name}`).length,
			post: !!resource.post
		}))
	}))
});
