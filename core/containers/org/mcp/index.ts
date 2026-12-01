import { handle, RpcError, VERSIONS } from './rpc.ts';
import type { Message } from './types.ts';

// An app's MCP face at POST /<app>/mcp, over the Streamable HTTP transport, stateless: every
// JSON-RPC request gets its response as JSON, with no session and no server-to-client stream.

const reply = (body: object, status = 200) =>
	Response.json({ jsonrpc: '2.0', ...body }, { status });

const fail = (code: number, message: string) => reply({ id: null, error: { code, message } }, 400);

export const serveMcp = async (req: Request, id: string) => {
	// The spec asks servers to refuse a browser Origin, against DNS rebinding; agents send none.
	if (req.headers.get('origin')) return new Response('Forbidden', { status: 403 });
	if (req.method !== 'POST')
		return new Response('Method not allowed', { status: 405, headers: { allow: 'POST' } });
	const version = req.headers.get('mcp-protocol-version');
	if (version && !VERSIONS.includes(version)) return fail(-32600, `Unsupported version ${version}`);
	const data: unknown = await req.json().catch(() => undefined);
	if (data === undefined) return fail(-32700, 'Parse error');
	const message = data as Message;
	if (!data || typeof data !== 'object' || Array.isArray(data) || message.jsonrpc !== '2.0')
		return fail(-32600, 'Invalid request');
	// Notifications and responses get no answer, only an acknowledgement.
	if (typeof message.method !== 'string' || message.id === undefined || message.id === null)
		return new Response(null, { status: 202 });
	try {
		const result = await handle(id, message.method, message.params ?? {});
		return reply({ id: message.id, result });
	} catch (error) {
		const code = error instanceof RpcError ? error.code : -32603;
		return reply({ id: message.id, error: { code, message: String((error as Error).message) } });
	}
};
