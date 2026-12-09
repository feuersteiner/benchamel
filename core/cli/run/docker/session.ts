import { priceFor } from '../record/pricing.ts';
import { imageModel } from '../record/result.ts';
import type { Pricing } from '../record/types.ts';
import type { Project } from './types.ts';
import { follow } from './compose.ts';

// Builds the agent's image, checks its model has a price, claims its folder, then starts the agent
// with the org, follows its logs until it exits and stops the org.
export const session = async (
	project: Project,
	image: string,
	prices: Map<string, Pricing>,
	claim: () => Promise<unknown>
) => {
	await project.run(['build', 'agent']);
	priceFor(prices, await imageModel(image));
	await claim();
	await project.run(['up', '-d', '--no-build', 'agent']);
	const agent = await project.id('agent');
	const code = await follow(agent);
	await project.run(['stop', 'org']).quiet();
	return { agent, org: await project.id('org'), code };
};
