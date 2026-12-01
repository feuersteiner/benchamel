export type Format = 'avif' | 'webp' | 'jpeg' | 'png';

export interface Params {
	width?: number;
	quality: number;
	format: Format;
}

const WIDTHS = [320, 480, 640, 960, 1280, 1920];
const FORMATS = new Set<Format>(['avif', 'webp', 'jpeg', 'png']);

// Widths snap up to a fixed ladder so the cache holds a few variants, not thousands.
export const snapWidth = (width: number) => WIDTHS.find((step) => step >= width) ?? WIDTHS.at(-1)!;

export const parseParams = (search: URLSearchParams, accept = ''): Params => {
	const width = Number(search.get('w'));
	const requested = search.get('fmt') as Format | null;
	const format = requested && FORMATS.has(requested) ? requested : accept.includes('image/avif') ? 'avif' : 'webp';
	const quality = Math.min(95, Math.max(30, Number(search.get('q')) || 75));
	return { ...(width > 0 ? { width: snapWidth(width) } : {}), quality, format };
};

export const cacheKey = (path: string, params: Params) =>
	[path, params.width ?? 'orig', params.quality, params.format].join('|');
