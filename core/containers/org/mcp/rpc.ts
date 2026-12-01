import { apps } from '../data/store.ts';
import { toolsOf } from './tools.ts';

export const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26'];

// A JSON-RPC error, with its code, for the transport to send back.
export class RpcError extends Error {
	constructor(
		readonly code: number,
		message: string
	) {
		super(message);
	}
}

const call = async (id: string, params: Record<string, unknown>) => {
	const tool = toolsOf(id).find((entry) => entry.name === params.name);
	if (!tool) throw new RpcError(-32602, `Unknown tool: ${params.name}`);
	const { status, body } = await tool.run((params.arguments ?? {}) as Record<string, unknown>);
	const error = status >= 400 ? (body as { error: string }).error : undefined;
	return {
		content: [{ type: 'text', text: error ?? JSON.stringify(body, null, 2) }],
		isError: error !== undefined
	};
};

// Answers one JSON-RPC request to an app's MCP server: initialize, ping, tools/list and
// tools/call. A failed call is a tool result with isError, not a JSON-RPC error.
export const handle = async (id: string, method: string, params: Record<string, unknown>) => {
	const app = apps.get(id)!;
	if (method === 'initialize') {
		const wanted = String(params.protocolVersion ?? '');
		return {
			protocolVersion: VERSIONS.includes(wanted) ? wanted : VERSIONS[0],
			capabilities: { tools: { listChanged: false } },
			serverInfo: { name: id, title: app.name, version: '1.0.0' },
			instructions: app.description
		};
	}
	if (method === 'ping') return {};
	if (method === 'tools/list')
		return {
			tools: toolsOf(id).map(({ name, description, inputSchema, annotations }) => ({
				name,
				description,
				inputSchema,
				annotations
			}))
		};
	if (method === 'tools/call') return call(id, params);
	throw new RpcError(-32601, `Method not found: ${method}`);
};
