import type { Outcome } from '../types.ts';

// One of an app's MCP tools, with the action that runs it.
export interface Tool {
	name: string;
	description: string;
	inputSchema: object;
	annotations: { readOnlyHint: boolean };
	run: (args: Record<string, unknown>) => Promise<Outcome>;
}

// A JSON-RPC message as it arrives, before it is checked.
export interface Message {
	jsonrpc?: unknown;
	id?: string | number | null;
	method?: unknown;
	params?: Record<string, unknown>;
}
