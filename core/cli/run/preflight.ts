import { exists } from '../add.ts';
import { composeFile } from './compose.ts';

interface Need {
	name: string;
	why: string;
}

const KEYS: Record<string, string> = {
	openai: 'OPENAI_API_KEY',
	anthropic: 'ANTHROPIC_API_KEY',
	google: 'GEMINI_API_KEY',
	xai: 'XAI_API_KEY',
	typesafeai: 'TYPESAFE_AI_API_KEY'
};

// The last value a Dockerfile's ENV lines give a variable, in either ENV form.
export const envValue = (dockerfile: string, name: string) => {
	const line = new RegExp(`^ENV[ \\t]+(?:\\S+=\\S*[ \\t]+)*${name}(?:=|[ \\t]+)(\\S+)`, 'gim');
	return [...dockerfile.matchAll(line)].at(-1)?.[1]?.replace(/^(["'])(.*)\1$/, '$2');
};

// A model id is provider/model; its provider says which key it needs.
const modelKey = (model: string, use: string): Need => {
	const provider = model.split('/')[0]!;
	const name = KEYS[provider];
	if (!name)
		throw new Error(
			`Unknown provider "${provider}" in ${use} ${model}. Known: ${Object.keys(KEYS).join(', ')}.`
		);
	return { name, why: `for ${use} ${model}` };
};

// Fails before any build with every missing variable at once. Empty counts as missing.
const check = (needs: Need[]) => {
	const missing = needs.filter(({ name }) => !process.env[name]);
	if (missing.length === 0) return;
	const lines = missing.map(({ name, why }) => `  ${name}, ${why}`);
	throw new Error(['Set these in the environment or the bench .env:', ...lines].join('\n'));
};

export const checkRunEnv = async (agentDir: string, privateDir: string) => {
	const file = `${agentDir}/Dockerfile`;
	const model = envValue(await Bun.file(file).text(), 'MODEL');
	if (!model) throw new Error(`${file} sets no MODEL.`);
	const needs = [modelKey(model, "the agent's model")];
	if (!(await exists(`${privateDir}/.git`)))
		needs.push({
			name: 'BENCHAMEL_PRIVATE_REPO',
			why: `the URL of the private runs repository, to create ${privateDir}`
		});
	check(needs);
};

// JUDGE_MODEL, or the default compose.yaml gives it.
export const checkJudgeEnv = async () => {
	const fallback = (await Bun.file(composeFile).text()).match(/\$\{JUDGE_MODEL:-([^}]+)\}/)?.[1];
	const model = process.env.JUDGE_MODEL || fallback;
	if (!model) throw new Error('Set JUDGE_MODEL: compose.yaml gives it no default.');
	check([modelKey(model, "the judge's model")]);
};
