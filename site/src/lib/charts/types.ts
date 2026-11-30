// One entry of a bench's report/results.json, as `benchamel report` writes it.
export interface Result {
	agent: string;
	eval: string;
	run: string;
	durationMs: number;
	costUsd: number;
	contextTokens: number;
	score?: number;
	tags?: string[];
	rating?: number;
}

// One agent's runs pooled: every run counts for cost and duration, judged runs for the score.
export interface AgentSummary {
	agent: string;
	runs: number;
	judged: number;
	meanScore: number | null;
	totalCost: number;
	meanDurationMs: number;
}
