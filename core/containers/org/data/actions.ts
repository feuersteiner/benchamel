// The actions both faces go through, so REST and MCP cost the same and see the same items.
import { addLatency } from './latency.ts';
import { checkItem } from './schema.ts';
import { all, post, resourceOf } from './store.ts';
import type { Item, Outcome } from '../types.ts';

const fail = (status: number, error: string): Outcome => ({ status, body: { error } });

// A list costs min(1000, 150 + 10 × items) ms of simulated latency.
export const list = async (app: string, resource: string): Promise<Outcome> => {
	const items = all(`${app}/${resource}`);
	await addLatency(Math.min(1000, 150 + 10 * items.length));
	return { status: 200, body: items };
};

// One item costs 50 ms. The last match wins, so a posted item overrides an org item.
export const get = async (app: string, resource: string, id: string): Promise<Outcome> => {
	await addLatency(50);
	const item = all(`${app}/${resource}`).findLast((entry) => String(entry.id) === id);
	return item ? { status: 200, body: item } : fail(404, `No ${resource} item has the id ${id}.`);
};

// A post costs 300 ms. It must match the resource's post schema, and gets an id if it has none.
export const create = async (app: string, resource: string, body: unknown): Promise<Outcome> => {
	const spec = resourceOf(app, resource)?.post;
	if (!spec) return fail(405, `${resource} does not accept posts.`);
	if (!body || typeof body !== 'object' || Array.isArray(body))
		return fail(400, 'The body must be a JSON object.');
	const problems = checkItem(spec.schema, body);
	if (problems.length) return fail(400, problems.join(' '));
	const item = { ...body, id: (body as Item).id ?? crypto.randomUUID() } as Item;
	await post(`${app}/${resource}`, item);
	await addLatency(300);
	return { status: 201, body: item };
};
