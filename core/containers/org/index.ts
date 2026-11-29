import { port } from './config.ts';
import { addLatency } from './latency.ts';
import { all, apis, has, post, type Item } from './store.ts';

const error = (status: number, message: string) => Response.json({ error: message }, { status });

Bun.serve({
	port,
	async fetch(req) {
		const [api, name, id, ...rest] = new URL(req.url).pathname.split('/').filter(Boolean);
		if (api !== 'api' || !name || rest.length) return error(404, 'not found');
		if (!has(name)) return error(404, `unknown API: ${name}`);

		if (req.method === 'GET' && id === undefined) {
			const items = all(name);
			await addLatency(Math.min(1000, 150 + 10 * items.length));
			return Response.json(items);
		}

		if (req.method === 'GET') {
			await addLatency(50);
			const item = all(name).findLast((i) => String(i.id) === decodeURIComponent(id));
			return item ? Response.json(item) : error(404, `no ${name} item with id ${id}`);
		}

		if (req.method === 'POST' && id === undefined) {
			let body: unknown;
			try {
				body = await req.json();
			} catch {
				return error(400, 'body must be JSON');
			}
			if (!body || typeof body !== 'object' || Array.isArray(body))
				return error(400, 'body must be a JSON object');
			const item = { ...body, id: (body as Item).id ?? crypto.randomUUID() } as Item;
			post(name, item);
			await addLatency(300);
			return Response.json(item, { status: 201 });
		}

		return error(405, 'method not allowed');
	}
});

console.log(`org APIs [${apis().join(', ')}] on :${port}`);
