export type State = 'queued' | 'building' | 'ready' | 'failed' | 'live' | 'superseded';

export interface Deploy {
	id: string;
	site: string;
	state: State;
	createdAt: string;
}

const NEXT: Record<State, State[]> = {
	queued: ['building', 'failed'],
	building: ['ready', 'failed'],
	ready: ['live'],
	failed: [],
	live: ['superseded'],
	superseded: ['live']
};

export const canMove = (from: State, to: State) => NEXT[from].includes(to);

// Promoting a deploy supersedes the site's current live deploy; rolling back is promoting an
// older superseded one.
export const promote = (deploys: Deploy[], id: string): Deploy[] => {
	const target = deploys.find((deploy) => deploy.id === id);
	if (!target || !canMove(target.state, 'live')) throw new Error(`deploy ${id} cannot go live`);
	return deploys.map((deploy) => {
		if (deploy.id === id) return { ...deploy, state: 'live' };
		if (deploy.site === target.site && deploy.state === 'live') return { ...deploy, state: 'superseded' };
		return deploy;
	});
};
