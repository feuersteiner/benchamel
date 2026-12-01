import { expect, test } from 'bun:test';
import { enabled } from './index.ts';

test('fully rolled out flags are on for everyone', () => {
	expect(enabled('avif-output', 'acct_123')).toBe(true);
});

test('unknown flags are off', () => {
	expect(enabled('does-not-exist', 'acct_123')).toBe(false);
});

test('listed accounts get a flag regardless of rollout', () => {
	expect(enabled('new-domain-wizard', 'acct_internal')).toBe(true);
});
