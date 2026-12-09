import { exists } from '../../add.ts';
import { envValue } from '../preflight.ts';
import { privateRoot } from '../record/private.ts';
import type { Pricing } from '../record/types.ts';
import { fresh } from './fresh.ts';
import { inputHash, setAside } from './inputs.ts';
import type { CompileSummary, RunDirs } from './types.ts';

// An agent's compile for an eval is cached once, beside its runs, until its inputs change.
export const compileFolder = (bench: string, agentId: string, evalId: string) =>
	`${privateRoot(bench)}/${agentId}/${evalId}/compiled`;

// The absolute container dir an agent compiles into, or undefined if it has no compile.md.
export const compileTarget = async (agentDir: string) => {
	if (!(await exists(`${agentDir}/compile.md`))) return undefined;
	const target = envValue(await Bun.file(`${agentDir}/Dockerfile`).text(), 'COMPILED');
	if (!target?.startsWith('/'))
		throw new Error(
			`${agentDir} has a compile.md, so its Dockerfile must set ENV COMPILED to the absolute dir it compiles into.`
		);
	return target;
};

// The agent's cached compile for the eval. It compiles first if the cache has no result.json, or
// one whose input hash differs, after moving the stale compile aside.
export const compile = async (dirs: RunDirs, target: string, prices: Map<string, Pricing>) => {
	const dir = compileFolder(dirs.bench, dirs.agentId, dirs.evalId);
	const inputs = await inputHash(dirs.env);
	const file = Bun.file(`${dir}/result.json`);
	const old: CompileSummary | undefined = (await file.exists()) ? await file.json() : undefined;
	if (old && old.inputs !== inputs) await setAside(dir);
	const cached = old?.inputs === inputs;
	if (!cached) await fresh(dirs, dir, target, prices, inputs);
	const result: CompileSummary = await Bun.file(`${dir}/result.json`).json();
	const { costUsd, durationMs, contextTokens } = result;
	console.log(`${cached ? 'Reusing the compile' : 'Compiled'} in ${dir}, which cost $${costUsd}.`);
	return { files: `${dir}/files`, summary: { costUsd, durationMs, contextTokens } };
};
