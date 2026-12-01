import { expect, test } from 'bun:test';
import { promote } from './deploys.ts';

test('promoting supersedes the live deploy of the same site only', () => {
	const result = promote(
		[
			{ id: '1', site: 's', state: 'live', createdAt: '' },
			{ id: '2', site: 's', state: 'ready', createdAt: '' },
			{ id: '3', site: 't', state: 'live', createdAt: '' }
		],
		'2'
	);
	expect(result.map((deploy) => deploy.state)).toEqual(['superseded', 'live', 'live']);
});
