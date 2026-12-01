import { expect, test } from 'bun:test';
import { canInvite, usedSeats } from './seats.ts';

const now = new Date('2024-02-20T00:00:00Z');

test('viewers and expired invites do not use seats', () => {
	const members = [
		{ email: 'o@a.example', role: 'owner' as const, invitedAt: '2023-01-01T00:00:00Z', acceptedAt: '2023-01-01T00:00:00Z' },
		{ email: 'v@a.example', role: 'viewer' as const, invitedAt: '2024-02-19T00:00:00Z' },
		{ email: 'd@a.example', role: 'developer' as const, invitedAt: '2024-02-01T00:00:00Z' }
	];
	expect(usedSeats(members, now)).toBe(1);
	expect(canInvite(members, 2, now)).toBe(true);
});
