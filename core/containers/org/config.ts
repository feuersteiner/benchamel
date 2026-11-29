export const orgDir = Bun.env.ORG_DIR!;
export const outputDir = Bun.env.OUTPUT_DIR!;
export const port = Number(Bun.env.PORT ?? 8080);

for (const [name, dir] of [
	['ORG_DIR', orgDir],
	['OUTPUT_DIR', outputDir]
]) {
	const stat = dir
		? await Bun.file(dir)
				.stat()
				.catch(() => null)
		: null;
	if (!stat?.isDirectory()) {
		console.error(`${name} must point to an existing directory (got ${dir ?? 'nothing'})`);
		process.exit(1);
	}
}
