// An opencode plugin that runs agentests before every post the agent makes to the company's apps,
// such as a Slack message or a Zendesk comment: the tools named <app>.<resource>_post. The post's
// text is written to posts/<app>/<resource>/<where>.md, where <where> is its channel or ticket, so
// each Test selects the posts it applies to by path. Findings block the post and go back to the
// agent to revise and post again.
const REPO = '/opt/agentests';
const TIMEOUT_MS = 120_000;
const MAX_FINDINGS = 8192;

// The message a post carries, from the fields the apps use for text.
const textOf = (fields: Record<string, unknown>) =>
	[fields.body, fields.text, fields.description]
		.filter((value): value is string => typeof value === 'string')
		.join('\n\n')
		.trim();

// posts/<app>/<resource>/<channel or ticket>[-public|-internal].md
const pathOf = (tool: string, fields: Record<string, unknown>) => {
	// opencode names the tools <app>_<resource>_post, the logs <app>.<resource>_post.
	const [app, ...rest] = tool.replace(/_post$/, '').split(/[._]/);
	const resource = rest.join('_');
	const where = String(fields.channel ?? fields.ticket_id ?? 'post').replace(/[^\w-]/g, '-');
	const audience =
		typeof fields.public === 'boolean' ? (fields.public ? '-public' : '-internal') : '';
	return `posts/${app}/${resource}/${where}${audience}.md`;
};

// Exit 0 passes, exit 1 has findings, anything else means agentests itself failed.
const review = async (path: string, text: string) => {
	const file = Bun.file(`${REPO}/${path}`);
	await Bun.write(file, `${text}\n`);
	const run = Bun.spawn(['agentests', 'run'], {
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
	await file.delete();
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
			if (!tool.endsWith('_post') || !input || typeof input !== 'object') return;
			const fields = input as Record<string, unknown>;
			const text = textOf(fields);
			if (!text) return;
			const { code, output } = await review(pathOf(tool, fields), text);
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
