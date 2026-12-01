import { expect, test } from 'bun:test';
import { cacheKey, parseParams, snapWidth } from './params.ts';

test('widths snap up the ladder', () => {
	expect(snapWidth(500)).toBe(640);
	expect(snapWidth(5000)).toBe(1920);
});

test('parameter order does not change the cache key', () => {
	const a = parseParams(new URLSearchParams('w=600&fmt=avif'));
	const b = parseParams(new URLSearchParams('fmt=avif&w=600'));
	expect(cacheKey('/a.jpg', a)).toBe(cacheKey('/a.jpg', b));
});

test('browsers that accept AVIF get it by default', () => {
	expect(parseParams(new URLSearchParams(''), 'image/avif,image/webp').format).toBe('avif');
});
