// The shared look of every chart: size, plot area, fonts, colours, axes and grid.
export const WIDTH = 1200;
export const HEIGHT = 700;
export const plot = { left: 120, right: WIDTH - 60, top: 140, bottom: HEIGHT - 110 };

const FONT = 'Helvetica, Arial, sans-serif';
const INK = '#1f2937';
export const MUTED = '#6b7280';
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
