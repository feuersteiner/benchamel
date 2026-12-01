// An opencode plugin that runs agentests before every post the agent makes to the company's apps,
// such as a Slack message or a Zendesk comment: the tools named <app>_<resource>_post. The post's
// text becomes the agentests repo's only Markdown file, so `agentests run` checks that message
// alone. Findings block the post and go back to the agent to revise and post again.
const REPO = '/opt/agentests';
const SUITE = Bun.env.AGENTESTS_SUITE ?? 'complex-support-01-policy';
const TIMEOUT_MS = 120_000;
const MAX_FINDINGS = 8192;

// The message a post carries, from the fields the apps use for text.
const textOf = (input: unknown) => {
	if (!input || typeof input !== 'object') return '';
	const fields = input as Record<string, unknown>;
	return [fields.body, fields.text, fields.description]
		.filter((value): value is string => typeof value === 'string')
		.join('\n\n')
		.trim();
};

// Exit 0 passes, exit 1 has findings, anything else means agentests itself failed.
const review = async (text: string) => {
	await Bun.write(`${REPO}/message.md`, `${text}\n`);
	const run = Bun.spawn(['agentests', 'run', SUITE], {
		cwd: REPO,
		stdout: 'pipe',
		stderr: 'pipe',
		timeout: TIMEOUT_MS
	});
	const [out, err, code] = await Promise.all([
		new Response(run.stdout).text(),
		new Response(run.stderr).text(),
		run.exited
	]);
	return { code, output: `${out}${err}`.trim().slice(-MAX_FINDINGS) };
};

export default {
	id: 'agentests',
	setup: async (context: {
		tool: {
			hook: (
				name: 'execute.before',
				callback: (event: { tool: string; input: unknown }) => Promise<void>
			) => Promise<unknown>;
		};
	}) => {
		await context.tool.hook('execute.before', async ({ tool, input }) => {
			if (!tool.endsWith('_post')) return;
			const text = textOf(input);
			if (!text) return;
			const { code, output } = await review(text);
			if (code === 0) return;
			// A broken review must not block every post of a paid run; the warning is in the logs.
			if (code !== 1)
				return console.error(`agentests could not review ${tool} (exit ${code}):\n${output}`);
			throw new Error(
				'This message was rejected by review and was not posted. Revise it to address the ' +
					`findings below, then post it again.\n\n${output}`
			);
		});
	}
};
