# Org server

Serves an eval's `org/` apps during a run, each as a REST API and an MCP server made from one definition. Pure Bun, no dependencies. Start it with `bun index.ts`.

- `config.ts`: reads `ORG_DIR`, `OUTPUT_DIR` and `PORT` (default 8080) from the environment. Exits if `OUTPUT_DIR` is missing; a missing `ORG_DIR` serves no apps.
- `types.ts`: the shapes shared by the server: an item, an app's `app.json` (name, description, resources, and a `post` with its JSON Schema for resources that accept posts) and an action's outcome.
- `data/manifest.ts`: `checkManifest`, every problem with an `app.json`. Pure, so `benchamel validate` uses it too.
- `data/schema.ts`: `checkItem`, every problem with a post against its resource's schema.
- `data/store.ts`: loads every `org/<app>/app.json` and its `org/<app>/<resource>.json` files, refusing to start on an invalid manifest. Keeps everything posted in memory and writes it to `output/<app>/<resource>.json` through one queue so writes never interleave. `org/` is never written.
- `data/actions.ts`: list, get and create, shared by both faces, with their latency: a list costs `min(1000, 150 + 10 × items)` ms, one item 50 ms, a post 300 ms. A post must match its resource's schema and gets an id if it has none.
- `api.ts`: the REST face, `GET /<app>/api/<resource>`, `GET /<app>/api/<resource>/<id>` and `POST /<app>/api/<resource>`.
- `mcp/`: the MCP face at `POST /<app>/mcp`, with the transport in `index.ts`, the JSON-RPC methods in `rpc.ts` and the tools in `tools.ts`: Streamable HTTP and stateless: JSON responses, `202` for notifications, `405` for `GET`, `403` for a browser `Origin`. Tools are `<resource>_list`, `<resource>_get` and, where posts are allowed, `<resource>_post` with the post schema as input. Failed calls are tool results with `isError`.
- `data/latency.ts`: keeps the run's simulated latency, `{ calls, ms }`, in `output/.latency.json`. The dot keeps it from clashing with an app's output folder.
- `index.ts`: the entry point. Runs `Bun.serve` and routes `GET /`, which lists every app for the harness to register at no latency, then each app's two faces.

Reads return the org items followed by the posted ones, so the agent sees its own writes. Getting one item returns the last match, so a posted item overrides an org item with the same id.
