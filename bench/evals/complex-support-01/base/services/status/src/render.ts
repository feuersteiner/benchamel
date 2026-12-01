export type Health = 'operational' | 'degraded' | 'partial-outage' | 'major-outage';

export interface Component {
	id: string;
	name: string;
	group: string;
}

const RANK: Health[] = ['operational', 'degraded', 'partial-outage', 'major-outage'];

// The banner shows the worst health of any component.
export const overall = (health: Record<string, Health>) =>
	Object.values(health).reduce<Health>((worst, h) => (RANK.indexOf(h) > RANK.indexOf(worst) ? h : worst), 'operational');

export const render = (components: Component[], health: Record<string, Health>) => {
	const groups = Map.groupBy(components, (component) => component.group);
	const rows = [...groups].map(
		([group, items]) =>
			`<h2>${group}</h2><ul>${items.map((c) => `<li class="${health[c.id] ?? 'operational'}">${c.name}</li>`).join('')}</ul>`
	);
	return `<!doctype html><title>HarborEdge status</title><p class="banner ${overall(health)}"></p>${rows.join('')}`;
};
