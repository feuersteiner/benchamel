# Benchamel

## Tooling

Use Bun for host JavaScript and Docker Compose for containers. Use `bun install` for dependencies, `bun` for TypeScript, `bun --bun run` for scripts, and `bunx --bun` for package binaries. Keep agent-specific tooling inside Docker images.

## Layout

- `core/` contains the published `benchamel` package.
- `bench/` contains agents, evals, and runs. Run CLI commands from the repository root with `bun --bun run bench <command>`, which runs the workspace `benchamel` binary in `bench/`. Use `--help` for syntax and copy `bench/.env.example` to `.env` at the root to configure model keys and the private runs repository.
- `site/` contains the SvelteKit website. Run `bun --bun run dev`, `build` or `check` from the root.

### Core

- `core/package.json` exposes the `benchamel` binary at `core/cli/index.ts`.
- `core/cli/validate/` checks inputs and builds agents. `core/cli/run/` handles preflight, Compose, artifact collection, and metrics. `core/cli/judge/` scores runs against `judge.yaml` locally. `core/cli/report/` aggregates results.
- `core/containers/compose.yaml` defines the base image in `agent/` and the Bun HTTP service in `org/`. See the [container guide](core/containers/README.md) and [org server guide](core/containers/org/AGENTS.md).
- `core/templates/` contains the starter agent, eval, and `.env.example`.
- `core/pricing/` contains per-model token rates and their JSON schema.

## Benchmark flow

Each `bench/agents/<agent-id>/Dockerfile` starts with `FROM benchamel` and sets `AGENT` and `MODEL`. Each `bench/evals/<eval-id>/` holds `task.md` with tags and a rating from 1 to 3, `judge.yaml` with its yes/no scoring rules, the starting repository in `base/`, simulated company data in `org/`, and optionally opencode skills in `skills/<name>/SKILL.md`. Agents opt into an eval's skills with `COPY --from=skills . <dir>`; the `skills` context is empty when the eval has none.

An agent with a `compile.md` prompt sets `ENV COMPILED=<dir>` and copies `COPY --from=compiled . ${COMPILED}`. Before its first run on an eval, the CLI runs it with `compile.md` as the task and an empty `compiled` context, and caches `$COMPILED` in `bench/runs/private/<agent-id>/<eval-id>/compiled/`. Its `result.json` records a sha256 of `compile.md` and the eval's `skills/`; when they change, the CLI renames the cache to `compiled-<date>` and compiles again. Every run builds with that cache, and its `result.json` reports the compile apart under `compile`.

Compose runs the agent against `base/` and passes it the task without frontmatter. Each org app's `app.json` defines its REST API and MCP server. The base image registers the MCP servers with opencode. The org service saves posts separately and tracks simulated latency. Containers receive inputs read-only or as copies.

The CLI collects the worktree archive, turns, and org output in `bench/runs/private/<agent-id>/<eval-id>/<run-id>/`. Successful runs write `result.json` there and copy it to `bench/runs/results/`. The judge runs locally against the artifacts and `judge.yaml`, with code checks and yes/no questions to Jev, then updates both copies. Checks run in the unzipped workdir with `OUTPUT` set to the run's absolute `output/` path.

## TypeScript

Run `bun --bun run lint` from the repository root. See the [ESLint rules](eslint-rules.js).

- Define object shapes with `interface` in the `types.ts` beside the code that uses them. Keep type aliases there too.
- Limit each `.ts` file to 70 lines of code. Blank lines and comments are excluded.
- When splitting `example.ts`, usually move the implementation into `example/` and export the main function from `example/index.ts`.
- When splitting TypeScript files, keep at most five `.ts` files in each directory. Group related files into subdirectories by concern.
- Name each `.ts` file with a single clear lowercase word. The site uses the framework filenames `vite.config.ts` and `src/app.d.ts`.
