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

// One bar chart: a bar per agent, with its label above and its name and note below.
export interface Bars {
	title: string;
	subtitle: string;
	yLabel: string;
	yTicks: number[];
	yFormat: (value: number) => string;
	agents: string[];
	values: (number | null)[];
	labels: string[];
	notes: string[];
}

// What frame() draws around a chart's marks.
export interface Frame {
	title: string;
	subtitle: string;
	yLabel: string;
	yTicks: number[];
	yFormat: (value: number) => string;
	xLabel: string;
	xTicks?: number[];
	xFormat?: (value: number) => string;
	body: string;
}
