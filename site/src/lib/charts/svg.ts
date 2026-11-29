// The shared look of every chart: size, plot area, fonts, colours, axes and grid.
export const WIDTH = 1200;
export const HEIGHT = 700;
export const plot = { left: 120, right: WIDTH - 60, top: 140, bottom: HEIGHT - 110 };

const FONT = 'Helvetica, Arial, sans-serif';
const INK = '#1f2937';
export const MUTED = '#6b7280';
const GRID = '#e5e7eb';
const PALETTE = ['#4e79a7', '#f28e2b', '#59a14f', '#e15759', '#76b7b2', '#b07aa1', '#9c755f'];

// One colour per agent, by its place in the sorted list of all agents, the same in every chart.
export const colourOf = (agents: string[], agent: string) =>
	PALETTE[agents.indexOf(agent) % PALETTE.length]!;

const escape = (value: string) => value.replace(/[&<>"]/g, (char) => `&#${char.charCodeAt(0)};`);

// Text in the chart's font, in ink unless the attributes give their own fill.
export const text = (x: number, y: number, value: string, attributes = '') => {
	const fill = attributes.includes('fill=') ? '' : ` fill="${INK}"`;
	return `<text x="${x}" y="${y}" font-family="${FONT}"${fill} ${attributes}>${escape(value)}</text>`;
};

// Round tick values from 0 to just above max, about five of them.
export const ticks = (max: number) => {
	if (max <= 0) return [0, 1];
	const raw = max / 5;
	const power = 10 ** Math.floor(Math.log10(raw));
	const step = [1, 2, 5, 10].map((factor) => factor * power).find((size) => size >= raw)!;
	const count = Math.ceil(max / step - 1e-9);
	return Array.from({ length: count + 1 }, (_, index) => Number((index * step).toPrecision(12)));
};

export const scaleY = (top: number) => (value: number) =>
	plot.bottom - (value / top) * (plot.bottom - plot.top);

export const scaleX = (top: number) => (value: number) =>
	plot.left + (value / top) * (plot.right - plot.left);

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
