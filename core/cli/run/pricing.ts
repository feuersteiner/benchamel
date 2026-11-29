import { absolute } from '../add.ts';

// One core/pricing/*.json file: USD per million tokens, see core/pricing/schema.json.
export interface Pricing {
	model: string;
	input: number;
	cached: number;
	write: number;
	output: number;
	longContext: { threshold: number; inputMultiplier: number; outputMultiplier: number } | null;
}

// The token counts of one model call, as opencode exports them.
export interface Tokens {
	input: number;
	output: number;
	reasoning: number;
	cache: { read: number; write: number };
}

const dir = absolute(`${import.meta.dir}/../../pricing`);

export const loadPricing = async () => {
	const prices = new Map<string, Pricing>();
	for await (const name of new Bun.Glob('*.json').scan({ cwd: dir })) {
		if (name === 'schema.json') continue;
		const pricing: Pricing = await Bun.file(`${dir}/${name}`).json();
		prices.set(pricing.model, pricing);
	}
	return prices;
};

// MODEL is provider/model#variant; the pricing files are keyed by the bare model id.
export const modelId = (model: string) => model.replace(/^[^/]*\//, '').replace(/#.*$/, '');

export const priceFor = (prices: Map<string, Pricing>, id: string) => {
	const pricing = prices.get(id);
	if (!pricing) throw new Error(`No file in core/pricing/ prices the model "${id}".`);
	return pricing;
};

// Everything the model read in one call: fresh input, cache reads and cache writes.
export const promptTokens = (tokens: Tokens) =>
	tokens.input + tokens.cache.read + tokens.cache.write;

// One call's cost in USD. Reasoning is billed as output; past the long-context threshold the
// multipliers apply to the whole call.
export const callCost = (pricing: Pricing, tokens: Tokens) => {
	const long = pricing.longContext;
	const isLong = long !== null && promptTokens(tokens) > long.threshold;
	const inputRate = isLong ? long.inputMultiplier : 1;
	const outputRate = isLong ? long.outputMultiplier : 1;
	const read =
		tokens.input * pricing.input +
		tokens.cache.read * pricing.cached +
		tokens.cache.write * pricing.write;
	const written = (tokens.output + tokens.reasoning) * pricing.output;
	return (read * inputRate + written * outputRate) / 1e6;
};
