import { mkdir, readdir } from 'node:fs/promises';

const pages = new URL('../pages/', import.meta.url);
const out = new URL('../dist/', import.meta.url);

const frontmatter = (text: string) => {
	const match = /^---\n([\s\S]*?)\n---\n/.exec(text);
	const title = match?.[1]?.match(/^title:\s*(.+)$/m)?.[1] ?? 'HarborEdge';
	return { title, body: match ? text.slice(match[0].length) : text };
};

// A tiny Markdown subset: headings, bold, list items and paragraphs.
const render = (markdown: string) =>
	markdown
		.trim()
		.split(/\n{2,}/)
		.map((block) => {
			if (block.startsWith('# ')) return `<h1>${block.slice(2)}</h1>`;
			if (block.startsWith('- '))
				return `<ul>${block.split('\n').map((line) => `<li>${line.slice(2)}</li>`).join('')}</ul>`;
			return `<p>${block}</p>`;
		})
		.join('\n')
		.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

await mkdir(out, { recursive: true });
for (const file of await readdir(pages)) {
	const { title, body } = frontmatter(await Bun.file(new URL(file, pages)).text());
	const html = `<!doctype html><title>${title}</title>\n${render(body)}\n`;
	await Bun.write(new URL(file.replace(/\.md$/, '.html'), out), html);
}
