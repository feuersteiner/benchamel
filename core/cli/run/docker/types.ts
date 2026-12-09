import type { compose } from './compose.ts';

// One compose project, as `compose` returns it.
export type Project = ReturnType<typeof compose>;
