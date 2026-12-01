import { expect, test } from 'bun:test';
import { overall } from './render.ts';

test('the worst component sets the banner', () => {
	expect(overall({ a: 'operational', b: 'partial-outage', c: 'degraded' })).toBe('partial-outage');
});
