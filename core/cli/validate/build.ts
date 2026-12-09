import { $ } from 'bun';
import { absolute, exists, target, templates } from '../add.ts';
import { skillsDir } from '../run/docker/compose.ts';

// Builds the agent's image with compose, from the given eval's base/ as its repo.
export const build = async (bench: string, id: string, evalId: string | undefined) => {
	const evalDir = evalId ? target(bench, 'eval', evalId).dir : `${templates}/eval`;
	if (!(await exists(evalDir))) return [`The eval to build against, ${evalDir}, does not exist.`];
	const compose = absolute(`${import.meta.dir}/../../containers/compose.yaml`);
	const env = {
		...process.env,
		AGENT_DIR: `${bench}/agents/${id}`,
		EVAL_DIR: evalDir,
		SKILLS_DIR: await skillsDir(evalDir),
		RUN_DIR: `${bench}/runs/${id}/${evalId ?? 'validate'}`
	};
	console.log(`Building against ${evalDir}`);
	const result = await $`docker compose -f ${compose} -p benchamel-validate build agent`
		.env(env)
		.nothrow();
	return result.exitCode === 0 ? [] : [`The Dockerfile does not build (exit ${result.exitCode}).`];
};
