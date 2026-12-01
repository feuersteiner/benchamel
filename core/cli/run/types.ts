// One core/pricing/*.json file: USD per million tokens, see core/pricing/schema.json.
export interface Pricing {
	model: string;
	input: number;
	cached: number;
	write: number;
	output: number;
	longContext: { threshold: number; inputMultiplier: number; outputMultiplier: number } | null;
}

// The token counts of one model call, as opencode exports them.
export interface Tokens {
	input: number;
	output: number;
	reasoning: number;
	cache: { read: number; write: number };
}

// One line of turns.jsonl, as much of it as the cost and context need.
export interface Turn {
	type?: string;
	model?: { id: string };
	tokens?: Tokens;
}

// A variable a run needs, and why.
export interface Need {
	name: string;
	why: string;
}
