import { $ } from 'bun';
import { callCost, modelId, priceFor, promptTokens } from './pricing.ts';
import type { Pricing, Tokens } from './pricing.ts';

interface Turn {
	type?: string;
	model?: { id: string };
	tokens?: Tokens;
}

// The bare model id an image runs, from the MODEL its Dockerfile sets.
export const imageModel = async (image: string) => {
	const env: string[] = await $`docker image inspect -f ${'{{json .Config.Env}}'} ${image}`.json();
	const model = env.find((line) => line.startsWith('MODEL='))?.slice('MODEL='.length);
	if (!model) throw new Error(`The image ${image} sets no MODEL.`);
	return modelId(model);
};

// Docker times have nanoseconds; Date.parse wants at most milliseconds.
const time = (text: string) => Date.parse(text.replace(/(\.\d{3})\d*/, '$1'));

const runningMs = async (container: string) => {
	const format = '{{.State.StartedAt}} {{.State.FinishedAt}}';
	const [start, end] = (await $`docker inspect -f ${format} ${container}`.text()).trim().split(' ');
	return time(end!) - time(start!);
};

const readTurns = async (file: string): Promise<Turn[]> => {
	const text = await Bun.file(file)
		.text()
		.catch(() => '');
	return text
		.split('\n')
		.filter((line) => line.trim())
		.map((line) => JSON.parse(line));
};

// duration: the agent container's running time plus the org APIs' simulated latency.
// cost: every model call priced from core/pricing/. contextTokens: the largest prompt of any call.
export const summarise = async (container: string, dir: string, prices: Map<string, Pricing>) => {
	const latency = await Bun.file(`${dir}/output/.latency.json`)
		.json()
		.catch(() => ({ ms: 0 }));
	const calls = (await readTurns(`${dir}/turns.jsonl`)).filter(
		(turn) => turn.type === 'assistant' && turn.tokens
	);
	if (calls.length === 0)
		throw new Error(`${dir}/turns.jsonl records no model calls, so cost and context are unknown.`);
	let cost = 0;
	let contextTokens = 0;
	for (const { model, tokens } of calls) {
		cost += callCost(priceFor(prices, model?.id ?? '?'), tokens!);
		contextTokens = Math.max(contextTokens, promptTokens(tokens!));
	}
	return {
		durationMs: (await runningMs(container)) + latency.ms,
		costUsd: Math.round(cost * 1e6) / 1e6,
		contextTokens
	};
};
