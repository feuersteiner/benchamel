import { command } from 'clinguini';
import { collectResults } from './collect.ts';
import { summarise } from './summary.ts';
import type { AgentSummary } from './types.ts';

const table = (summaries: AgentSummary[]) => {
	const rows = [
		['agent', 'runs', 'judged', 'mean score', 'total cost', 'mean duration'],
		...summaries.map((summary) => [
			summary.agent,
			String(summary.runs),
			String(summary.judged),
			summary.meanScore?.toFixed(1) ?? '-',
			`$${summary.totalCost.toFixed(2)}`,
			`${(summary.meanDurationMs / 60_000).toFixed(1)} min`
		])
	];
	const widths = rows[0]!.map((_, column) => Math.max(...rows.map((row) => row[column]!.length)));
	return rows
		.map((row) =>
			row
				.map((cell, column) => cell.padEnd(widths[column]!))
				.join('  ')
				.trimEnd()
		)
		.join('\n');
};

export const report = command({
	name: 'report',
	description: 'Pool the latest run of each agent on each eval into report/results.json',
	handler: async () => {
		const bench = process.cwd();
		const results = await collectResults(bench);
		if (results.length === 0) {
			console.log(`No results under ${bench}/runs/results/ yet, so nothing was written.`);
			return;
		}
		const path = `${bench}/report/results.json`;
		await Bun.write(path, JSON.stringify(results, null, '\t') + '\n');
		console.log(table(summarise(results)) + '\n');
		console.log(`Wrote ${results.length} runs to ${path}`);
	}
});
