import { barChart } from './bars.js';
import { frame } from './frame.js';
import { colourOf, scaleX, scaleY, text, ticks } from './svg.js';
import type { AgentSummary, Result } from './types.js';

export const scoreByAgent = (summaries: AgentSummary[]) =>
	barChart({
		title: 'Score by agent',
		subtitle: 'Mean judge score over each agent’s judged runs; n is the number of judged runs.',
		yLabel: 'Mean score (0 to 10)',
		yTicks: [0, 2, 4, 6, 8, 10],
		yFormat: String,
		agents: summaries.map((summary) => summary.agent),
		values: summaries.map((summary) => summary.meanScore),
		labels: summaries.map((summary) => summary.meanScore?.toFixed(1) ?? ''),
		notes: summaries.map((summary) =>
			summary.judged === 0 ? 'not judged' : `n = ${summary.judged}`
		)
	});

// Seconds when every mean is under two minutes, otherwise minutes.
export const durationByAgent = (summaries: AgentSummary[]) => {
	const means = summaries.map((summary) => summary.meanDurationMs);
	const [unit, per] = Math.max(...means) < 120_000 ? ['seconds', 1000] : ['minutes', 60_000];
	const values = means.map((ms) => ms / per);
	return barChart({
		title: 'Duration by agent',
		subtitle: 'Mean duration of every run, judged or not, including simulated API latency.',
		yLabel: `Mean duration (${unit})`,
		yTicks: ticks(Math.max(...values)),
		yFormat: String,
		agents: summaries.map((summary) => summary.agent),
		values,
		labels: values.map((value) => value.toFixed(1)),
		notes: summaries.map((summary) => `n = ${summary.runs}`)
	});
};

// One point per judged run; the legend maps colours to agents.
export const costVsScore = (agents: string[], results: Result[]) => {
	const judged = results.filter((result) => result.score !== undefined);
	const xTicks = ticks(Math.max(...judged.map((result) => result.costUsd)));
	const top = xTicks.at(-1)!;
	const decimals = top < 10 ? 2 : 0;
	const x = scaleX(top);
	const y = scaleY(10);
	const points = judged.map(
		(result) =>
			`<circle cx="${x(result.costUsd)}" cy="${y(result.score!)}" r="9" fill="${colourOf(agents, result.agent)}" fill-opacity="0.85" stroke="#ffffff" stroke-width="2"/>`
	);
	// One row above the plot, so no point can hide under it.
	const shown = agents.filter((agent) => judged.some((result) => result.agent === agent));
	let left = 48;
	const legend = shown.map((agent) => {
		const item =
			`<circle cx="${left}" cy="114" r="8" fill="${colourOf(agents, agent)}"/>` +
			text(left + 16, 120, agent, 'font-size="17"');
		left += 40 + agent.length * 9;
		return item;
	});
	return frame({
		title: 'Cost vs score',
		subtitle: 'One point per judged run. Up and to the left is better.',
		yLabel: 'Score (0 to 10)',
		yTicks: [0, 2, 4, 6, 8, 10],
		yFormat: String,
		xLabel: 'Cost per run (USD)',
		xTicks,
		xFormat: (value) => `$${value.toFixed(decimals)}`,
		body: [...points, ...legend].join('\n')
	});
};
