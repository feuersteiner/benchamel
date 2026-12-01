import { outputDir } from '../config.ts';
import { readJson, save } from './store.ts';

const latencyFile = `${outputDir}/.latency.json`;
const latency = await readJson(latencyFile, { calls: 0, ms: 0 });

export const addLatency = (ms: number) => {
	latency.calls += 1;
	latency.ms += ms;
	return save(latencyFile, latency);
};
