import { orgDir, outputDir } from './config.ts';

export interface Item {
	id: string | number;
	[key: string]: unknown;
}

const NAME = /^[a-z0-9_-]+$/i;
const postedFile = (name: string) => `${outputDir}/${name}.json`;

export const readJson = async <T>(path: string, fallback: T): Promise<T> => {
	const file = Bun.file(path);
	return (await file.exists()) ? file.json() : fallback;
};

let writes: Promise<unknown> = Promise.resolve();
export const save = (path: string, data: unknown) =>
	(writes = writes.catch(() => {}).then(() => Bun.write(path, JSON.stringify(data, null, 2))));

const org = new Map<string, Item[]>();
const posted = new Map<string, Item[]>();
for await (const file of new Bun.Glob('*.json').scan({ cwd: orgDir })) {
	const name = file.slice(0, -'.json'.length);
	if (!NAME.test(name)) continue;
	const items = await Bun.file(`${orgDir}/${file}`).json();
	if (!Array.isArray(items)) throw new Error(`${file} must hold a JSON array`);
	org.set(name, items);
	posted.set(name, await readJson<Item[]>(postedFile(name), []));
}

export const apis = () => [...org.keys()];
export const has = (name: string) => org.has(name);
export const all = (name: string) => [...org.get(name)!, ...posted.get(name)!];

export const post = (name: string, item: Item) => {
	posted.get(name)!.push(item);
	return save(postedFile(name), posted.get(name));
};
