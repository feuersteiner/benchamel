// Prints merged pull request titles since the last tag, grouped by workspace.
import { $ } from 'bun';

const last = (await $`git describe --tags --abbrev=0`.nothrow().text()).trim();
const range = last ? `${last}..HEAD` : 'HEAD';
const lines = (await $`git log ${range} --merges --pretty=%s`.text()).trim().split('\n').filter(Boolean);
const groups = Map.groupBy(lines, (line) => line.match(/^(\w[\w-]*):/)?.[1] ?? 'other');
for (const [group, entries] of groups) console.log(`\n## ${group}\n${entries.map((entry) => `- ${entry}`).join('\n')}`);
