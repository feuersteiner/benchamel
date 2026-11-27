// Serves an eval's connectors: mock HTTP APIs over the JSON in its org data directories.
// GETs read the org data; POSTs are recorded in the run's output folder.
import type { Connector } from "../types.ts";
import { listCollection, readRecord, resolveDataDirs } from "./data.ts";
import { createRecorder } from "./record.ts";
import { fail, json } from "./respond.ts";
import { parseRoute } from "./route.ts";

/** Starts the connector server on a free local port; rejects if a connector is misconfigured. */
export const serveConnectors = async (options: {
  evalDir: string;
  connectors: Connector[];
  outputDir: string;
}): Promise<{ url: string; stop: () => Promise<void> }> => {
  const dataDirs = await resolveDataDirs(options.evalDir, options.connectors);
  const record = createRecorder(options.outputDir);

  const handle = async (request: Request): Promise<Response> => {
    const route = parseRoute(request.url);
    if (!route) return fail(404, "not found");
    const dataDir = dataDirs.get(route.connector);
    if (!dataDir) return fail(404, "unknown connector");

    // `/<connector>/<collection>`: list with GET, record with POST.
    if (route.id === undefined) {
      if (request.method === "GET") {
        const records = await listCollection(dataDir, route.collection);
        if (records === undefined) return fail(404, "unknown collection");
        return json(records);
      }
      if (request.method === "POST") return record(route, request);
      return fail(405, "method not allowed");
    }

    // `/<connector>/<collection>/<id>`: read with GET.
    if (request.method !== "GET") return fail(405, "method not allowed");
    const content = await readRecord(dataDir, route.collection, route.id);
    if (content === undefined) return fail(404, "unknown record");
    return json(content);
  };

  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch: handle,
    // Anything unexpected, such as an org record that is not valid JSON, is a JSON 500.
    error: () => fail(500, "internal error"),
  });
  return { url: server.url.origin, stop: () => server.stop() };
};
