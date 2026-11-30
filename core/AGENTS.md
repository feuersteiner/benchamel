# Benchamel core

## Tooling

**Use Bun or Docker only.** Bun is the sole host JavaScript runtime and package manager. Use `bun install` for dependencies, `bun` for TypeScript, `bun --bun run` for package scripts, and `bunx --bun` for package binaries. Run container builds and services through Docker and `docker compose`. Keep agent-specific tooling inside Docker images.

## Layout

- `package.json` exposes the `benchamel` binary at `cli/index.ts`.
- `cli/` contains the commands. `validate/` checks inputs and builds agents, `run/` handles preflight, Compose, artifact collection and metrics, and `report/` aggregates results.
- `containers/compose.yaml` defines the base image in `agent/`, the isolated judge in `judge/`, and the Bun HTTP service in `org/`. See [container details](containers/README.md) and [org server guidelines](containers/org/AGENTS.md).
- `templates/` contains the starter agent, eval, and `.env.example`.
- `pricing/` contains per-model token rates and their JSON schema.

## Benchmark flow

Agents live in `agents/<agent-id>/`. Their Dockerfile starts with `FROM benchamel` and sets `AGENT` and `MODEL`. Evals live in `evals/<eval-id>/` with `task.md` (tags and rating 1–3), `judge.md`, the starting repo in `base/`, and simulated company data in `org/`.

Compose runs the agent against `base/` and gives it the task without frontmatter. The org service exposes the eval's JSON collections over HTTP, saves POSTs separately, and tracks simulated latency. Containers receive inputs read-only or as copies. The CLI copies out the worktree archive, turns, and org output to `runs/private/<agent-id>/<eval-id>/<run-id>/`. Successful runs write `result.json` there and a public copy in `runs/results/`. The judge runs separately against those artifacts and `judge.md`, then writes its score to both result copies.

## CLI

Run from the bench directory, using `bun --bun run benchamel <command>` with the package installed or `bun ../core/cli/index.ts <command>` from this repo's `bench/`. Use `--help` to see command syntax. Copy the generated `.env.example` to `.env` to configure model keys and the private runs repository.
