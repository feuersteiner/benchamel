import { expect, test } from 'bun:test';
import { BuildQueue } from './queue.ts';

test('one busy account does not starve another', () => {
	const queue = new BuildQueue(1);
	queue.push({ id: 'a1', account: 'a', enqueuedAt: 1 });
	queue.push({ id: 'a2', account: 'a', enqueuedAt: 2 });
	queue.push({ id: 'b1', account: 'b', enqueuedAt: 3 });
	expect(queue.next()?.id).toBe('a1');
	expect(queue.next()?.id).toBe('b1');
	expect(queue.next()).toBeUndefined();
});
