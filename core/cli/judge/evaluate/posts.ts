import type { Judge } from '../types.ts';
import type { Item, Sent } from './types.ts';

const matches = (item: Item, where: Record<string, unknown> = {}) =>
	Object.entries(where).every(([key, value]) => Bun.deepEquals(item[key], value));

// Each recipient's posts, and how many posts went to no recipient, from a run's output/.
export const collect = async (judge: Judge, output: string): Promise<Sent> => {
	const files = new Map<string, Item[]>();
	for (const path of new Bun.Glob('*/*.json').scanSync(output))
		files.set(path.slice(0, -'.json'.length), await Bun.file(`${output}/${path}`).json());
	const claimed = new Set<Item>();
	const posts: Record<string, Item[]> = {};
	for (const [name, recipient] of Object.entries(judge.recipients)) {
		posts[name] = (files.get(recipient.post) ?? []).filter((item) =>
			matches(item, recipient.where)
		);
		posts[name].forEach((item) => claimed.add(item));
	}
	const all = [...files.values()].flat();
	return { posts, extra: all.filter((item) => !claimed.has(item)).length };
};
