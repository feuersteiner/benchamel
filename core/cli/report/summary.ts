import type { AgentSummary, Result } from './types.ts';

const mean = (values: number[]) =>
	values.length === 0 ? null : values.reduce((sum, value) => sum + value, 0) / values.length;

// Per agent, sorted by id: every run counts for cost and duration, judged runs for the score.
export const summarise = (results: Result[]): AgentSummary[] =>
	[...new Set(results.map((result) => result.agent))].map((agent) => {
		const runs = results.filter((result) => result.agent === agent);
		const scores = runs.flatMap((run) => (run.score === undefined ? [] : [run.score]));
		return {
			agent,
			runs: runs.length,
			judged: scores.length,
			meanScore: mean(scores),
			totalCost: runs.reduce((sum, run) => sum + run.costUsd, 0),
			meanDurationMs: mean(runs.map((run) => run.durationMs)) ?? 0
		};
	});
