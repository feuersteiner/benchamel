import { $ } from 'bun';
import { absolute } from '../add.ts';

export const composeFile = absolute(`${import.meta.dir}/../../containers/compose.yaml`);

// A fresh compose project name, so runs and judgings can go in parallel.
export const projectName = (kind: string, agentId: string, evalId: string) =>
	`benchamel-${kind}-${agentId}-${evalId}-${crypto.randomUUID().slice(0, 8)}`;

export const compose = (name: string, env: Record<string, string>) => {
	const full = { ...process.env, ...env };
	const run = (args: string[]) =>
		$`docker compose -f ${composeFile} -p ${name} --profile judge ${args}`.env(full);
	const id = async (service: string) => (await run(['ps', '-a', '-q', service]).text()).trim();
	const down = () => run(['down', '-v', '--remove-orphans']).quiet().nothrow();
	return { run, id, down };
};

// Runs the work, then always cleans up: on success, on failure and on Ctrl-C.
export const cleanly = async (cleanup: () => Promise<unknown>, work: () => Promise<void>) => {
	const interrupt = async () => {
		await cleanup();
		process.exit(130);
	};
	process.once('SIGINT', interrupt);
	try {
		await work();
	} finally {
		process.off('SIGINT', interrupt);
		await cleanup();
	}
};

// Streams a container's logs until it exits, then returns its exit code.
export const follow = async (id: string) => {
	await $`docker logs -f ${id}`.nothrow();
	return Number((await $`docker wait ${id}`.text()).trim());
};
