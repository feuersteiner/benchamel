import { serveApi } from './api.ts';
import { port } from './config.ts';
import { serveMcp } from './mcp/index.ts';
import { apps, index } from './data/store.ts';

const error = (status: number, message: string) => Response.json({ error: message }, { status });

const segments = (pathname: string) => {
	try {
		return pathname.split('/').filter(Boolean).map(decodeURIComponent);
	} catch {
		return null;
	}
};

// GET / lists the apps. Each app then has two faces on the same items: its REST API under
// /<app>/api/ and its MCP server at /<app>/mcp.
Bun.serve({
	port,
	async fetch(req) {
		const path = segments(new URL(req.url).pathname);
		if (!path) return error(400, 'Bad path.');
		if (path.length === 0)
			return req.method === 'GET' ? Response.json(index()) : error(405, 'Method not allowed.');
		const [app, face, ...rest] = path as [string, ...string[]];
		if (!apps.has(app)) return error(404, `Unknown app: ${app}.`);
		if (face === 'mcp' && rest.length === 0) return serveMcp(req, app);
		if (face === 'api' && (rest.length === 1 || rest.length === 2))
			return serveApi(req, app, rest[0]!, rest[1]);
		return error(404, 'Not found.');
	}
});

console.log(`org apps [${[...apps.keys()].sort().join(', ')}] on :${port}`);
