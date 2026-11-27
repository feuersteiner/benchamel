// Records POSTed bodies as `<outputDir>/<connector>/<collection>/<n>.json`. Recorded bodies
// never reach the org data and are never served back by GETs.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fail, json } from "./respond.ts";
import type { Route } from "./route.ts";

/** The POST handler for one run; `n` counts arrivals in each collection from 1. */
export const createRecorder = (outputDir: string) => {
  // Per `<connector>/<collection>`: POSTs received so far.
  const arrivals = new Map<string, number>();

  const record = async (
    { connector, collection }: Route,
    request: Request,
  ): Promise<Response> => {
    // Taken before any await, so concurrent POSTs never share a number.
    // A body that turns out not to be JSON still uses up its number.
    const key = `${connector}/${collection}`;
    const n = (arrivals.get(key) ?? 0) + 1;
    arrivals.set(key, n);

    let body: unknown;
    try {
      body = JSON.parse(await request.text());
    } catch {
      return fail(400, "body is not valid JSON");
    }

    const dir = path.join(outputDir, connector, collection);
    await mkdir(dir, { recursive: true });
    await writeFile(
      path.join(dir, `${n}.json`),
      `${JSON.stringify(body, null, 2)}\n`,
    );
    return json({ id: String(n) }, 201);
  };

  return record;
};
