import { frame } from './frame.js';
import { colourOf, MUTED, plot, scaleY, text } from './svg.js';
import type { Bars } from './types.js';

// One bar per agent, its value above it and its name and note below.
export const barChart = (chart: Bars) => {
	const y = scaleY(chart.yTicks.at(-1)!);
	const band = (plot.right - plot.left) / chart.agents.length;
	const width = Math.min(band * 0.6, 160);
	const body = chart.agents.map((agent, index) => {
		const middle = plot.left + band * (index + 0.5);
		const value = chart.values[index] ?? null;
		const top = value === null ? plot.bottom : y(value);
		const bar =
			value === null
				? ''
				: `<rect x="${middle - width / 2}" y="${top}" width="${width}" height="${plot.bottom - top}" fill="${colourOf(chart.agents, agent)}" rx="3"/>` +
					text(
						middle,
						top - 10,
						chart.labels[index]!,
						'font-size="18" font-weight="bold" text-anchor="middle"'
					);
		const note = `font-size="15" text-anchor="middle" fill="${MUTED}"`;
		return (
			bar +
			text(middle, plot.bottom + 30, agent, 'font-size="17" text-anchor="middle"') +
			text(middle, plot.bottom + 54, chart.notes[index]!, note)
		);
	});
	return frame({ ...chart, xLabel: 'Agent', body: body.join('\n') });
};
