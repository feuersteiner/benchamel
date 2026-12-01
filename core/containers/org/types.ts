// An item in a resource: any JSON object with an id.
export interface Item {
	id: string | number;
	[key: string]: unknown;
}

// The parts of JSON Schema an app's posts use.
export interface Schema {
	type?: string;
	description?: string;
	properties?: Record<string, Schema>;
	required?: string[];
	items?: Schema;
	enum?: unknown[];
}

export interface Resource {
	description: string;
	post?: { description: string; schema: Schema };
}

// An app's app.json: what the app is and what each of its resources holds.
export interface App {
	name: string;
	description: string;
	resources: Record<string, Resource>;
}

// What an action answers: a status and a body, which REST sends as is and MCP wraps as a tool
// result.
export interface Outcome {
	status: number;
	body: unknown;
}
