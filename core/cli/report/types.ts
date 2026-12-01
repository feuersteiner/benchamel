// One run's result.json, as `run` writes it and `judge` adds the score to, with its eval's tags
// and rating.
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

export interface AgentSummary {
	agent: string;
	runs: number;
	judged: number;
	meanScore: number | null;
	totalCost: number;
	meanDurationMs: number;
}
