// Tags a release: bun scripts/release.ts 2024.03.04
import { $ } from 'bun';

const version = Bun.argv[2];
if (!version || !/^\d{4}\.\d{2}\.\d{2}(-\d+)?$/.test(version)) {
	console.error('usage: bun scripts/release.ts <yyyy.mm.dd[-n]>');
	process.exit(1);
}
const branch = (await $`git branch --show-current`.text()).trim();
if (branch !== 'main') throw new Error(`releases are cut from main, not ${branch}`);
await $`bun test`;
await $`git tag -a v${version} -m ${`Release ${version}`}`;
console.log(`Tagged v${version}. Push it with: git push origin v${version}`);
