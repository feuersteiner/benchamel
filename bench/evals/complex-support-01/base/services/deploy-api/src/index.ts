import { logger } from '@harboredge/logger';
import { promote, type Deploy } from './deploys.ts';
import { BuildQueue } from './queue.ts';

const log = logger('deploy-api');
const queue = new BuildQueue(Number(Bun.env.BUILD_CONCURRENCY ?? 3));
let deploys: Deploy[] = [];

Bun.serve({
	port: Number(Bun.env.PORT ?? 3000),
	async fetch(req) {
		const url = new URL(req.url);
		const [, resource, id, action] = url.pathname.split('/');
		if (resource !== 'deploys') return new Response('not found', { status: 404 });
		if (req.method === 'POST' && !id) {
			const { site, account } = (await req.json()) as { site: string; account: string };
			const deploy: Deploy = { id: crypto.randomUUID(), site, state: 'queued', createdAt: new Date().toISOString() };
			deploys.push(deploy);
			queue.push({ id: deploy.id, account, enqueuedAt: Date.now() });
			log.info('deploy queued', { site, id: deploy.id });
			return Response.json(deploy, { status: 201 });
		}
		if (req.method === 'POST' && action === 'promote') {
			deploys = promote(deploys, id!);
			return Response.json(deploys.find((deploy) => deploy.id === id));
		}
		const deploy = deploys.find((entry) => entry.id === id);
		return deploy ? Response.json(deploy) : new Response('not found', { status: 404 });
	}
});
