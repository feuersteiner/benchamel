import { command } from 'clinguini';
// An absolute, normalised path; a relative one starts from the current folder.
export const absolute = (path: string) =>
	Bun.fileURLToPath(new URL(path, Bun.pathToFileURL(`${process.cwd()}/`))).replace(/(.)\/$/, '$1');

export const templates = absolute(`${import.meta.dir}/../templates`);

const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export const exists = async (path: string) =>
	(await Bun.file(path)
		.stat()
		.catch(() => null)) !== null;

// Checks the kind and id from the command line and returns the folder they name in the bench.
export const target = (bench: string, kind: string | undefined, id: string | undefined) => {
	if (kind !== 'agent' && kind !== 'eval')
		throw new Error(`Kind must be agent or eval, not "${kind}".`);
	if (!id || !ID.test(id)) throw new Error(`Id must be kebab-case, like my-${kind}, not "${id}".`);
	return { kind, dir: `${bench}/${kind}s/${id}` } as const;
};

export const copyTemplate = async (kind: 'agent' | 'eval', dir: string) => {
	const from = `${templates}/${kind}`;
	for await (const file of new Bun.Glob('**/*').scan({ cwd: from, dot: true }))
		await Bun.write(`${dir}/${file}`, Bun.file(`${from}/${file}`));
};

export const add = command({
	name: 'add',
	description: 'Create a new agent or eval from its template',
	params: [
		{ name: 'kind', description: 'agent or eval' },
		{ name: 'id', description: 'Kebab-case id, the name of its folder' }
	],
	handler: async ({ params }) => {
		const { kind, dir } = target(process.cwd(), params.kind, params.id);
		if (await exists(dir)) throw new Error(`${dir} already exists.`);
		await copyTemplate(kind, dir);
		console.log(`Created ${dir}`);
	}
});
