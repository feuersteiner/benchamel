import { create, get, list } from './data/actions.ts';
import { resourceOf } from './data/store.ts';
import type { Outcome } from './types.ts';

const send = ({ status, body }: Outcome) => Response.json(body, { status });

// An app's REST face: GET /<app>/api/<resource>, GET /<app>/api/<resource>/<id> and
// POST /<app>/api/<resource>.
export const serveApi = async (req: Request, app: string, resource: string, id?: string) => {
	if (!resourceOf(app, resource))
		return send({ status: 404, body: { error: `${app} has no resource ${resource}.` } });
	if (req.method === 'GET')
		return send(await (id === undefined ? list(app, resource) : get(app, resource, id)));
	if (req.method === 'POST' && id === undefined) {
		const body = await req.json().catch(() => undefined);
		return send(await create(app, resource, body));
	}
	return send({ status: 405, body: { error: 'Method not allowed.' } });
};
