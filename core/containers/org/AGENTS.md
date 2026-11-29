# Org server

Serves an eval's `org/` folder as HTTP APIs during a run. Pure Bun, no dependencies. Start it with `bun index.ts`.

- `config.ts`: reads `ORG_DIR`, `OUTPUT_DIR` and `PORT` (default 8080) from the environment, and exits if either folder is missing.
- `store.ts`: loads every `org/<name>.json` as the items of `/api/<name>`, keeps everything POSTed in memory, and writes it to `output/<name>.json` through one queue so writes never interleave. `org/` is never written.
- `latency.ts`: keeps the run's simulated latency, `{ calls, ms }`, in `output/.latency.json`. The dot keeps it from clashing with an API's output file.
- `index.ts`: the entry point. Runs `Bun.serve`, routes `GET /api/<name>`, `GET /api/<name>/<id>` and `POST /api/<name>`, and adds each call's cost to the latency: a list costs `min(1000, 150 + 10 × items)` ms, one item 50 ms, a POST 300 ms.

GETs return the org items followed by the posted ones, so the agent sees its own writes. Getting one item returns the last match, so a posted item overrides an org item with the same id.
