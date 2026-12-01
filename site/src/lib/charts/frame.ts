import { HEIGHT, MUTED, plot, scaleX, scaleY, text, WIDTH } from './svg.js';
import type { Frame } from './types.js';

const GRID = '#e5e7eb';
const tickLabel = 'font-size="16" fill="#6b7280"';

// The page around a chart's marks: title, horizontal grid, y ticks and both axis labels.
export const frame = (chart: Frame) => {
	const y = scaleY(chart.yTicks.at(-1)!);
	const grid = chart.yTicks.map(
		(tick) =>
			`<line x1="${plot.left}" x2="${plot.right}" y1="${y(tick)}" y2="${y(tick)}" stroke="${tick === 0 ? MUTED : GRID}" stroke-width="${tick === 0 ? 1.5 : 1}"/>` +
			text(plot.left - 14, y(tick) + 5, chart.yFormat(tick), `${tickLabel} text-anchor="end"`)
	);
	const x = scaleX(chart.xTicks?.at(-1) ?? 1);
	const xTicks = (chart.xTicks ?? []).map((tick) =>
		text(x(tick), plot.bottom + 28, chart.xFormat!(tick), `${tickLabel} text-anchor="middle"`)
	);
	const middle = (plot.top + plot.bottom) / 2;
	return [
		`<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">`,
		`<rect width="${WIDTH}" height="${HEIGHT}" fill="#ffffff"/>`,
		text(40, 52, chart.title, 'font-size="30" font-weight="bold"'),
		text(40, 84, chart.subtitle, `font-size="18" fill="${MUTED}"`),
		...grid,
		...xTicks,
		text(
			44,
			middle,
			chart.yLabel,
			`font-size="18" text-anchor="middle" transform="rotate(-90 44 ${middle})"`
		),
		text(
			(plot.left + plot.right) / 2,
			HEIGHT - 24,
			chart.xLabel,
			'font-size="18" text-anchor="middle"'
		),
		chart.body,
		'</svg>'
	].join('\n');
};
