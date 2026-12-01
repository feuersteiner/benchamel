export const orgDir = Bun.env.ORG_DIR!;
export const outputDir = Bun.env.OUTPUT_DIR!;
export const port = Number(Bun.env.PORT ?? 8080);

const isDir = async (dir: string | undefined) =>
	dir
		? (
				await Bun.file(dir)
					.stat()
					.catch(() => null)
			)?.isDirectory()
		: false;

if (!(await isDir(outputDir))) {
	console.error(`OUTPUT_DIR must point to an existing directory (got ${outputDir ?? 'nothing'})`);
	process.exit(1);
}

// An eval may have no apps, and Git keeps no empty folder, so a missing org/ serves nothing.
export const hasOrg = await isDir(orgDir);
