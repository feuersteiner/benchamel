# Containers

`compose.yaml` starts every container. One run is one compose project. Host paths come from `AGENT_DIR`, `EVAL_DIR`, `COMPILED_DIR` and `SKILLS_DIR`.

- `agent/`: the `benchamel` base image. Every agent variant builds `FROM benchamel`. Compose builds it first through the build-only `base` service.
- `empty/`: an empty build context, the default for the agent's `compiled` and `skills` contexts.
- `org/`: the organisation's apps, each served as a REST API and an MCP server, run on the stock `oven/bun` image.

## How a run gets out of its containers

No container writes to the host: inputs are read-only mounts or copied in, and the CLI copies outputs out of the stopped containers, then runs `docker compose down -v`. Images stay cached. The run's folder on the host, `runs/private/<agent-id>/<eval-id>/<run-id>/`, is the handoff.

If the agent has a `compile.md` and the eval has no compile yet, `run` first runs the agent with `compile.md` as its task, built with the empty `compiled` context. It copies `$COMPILED` and `/turns.jsonl` out into `runs/private/<agent-id>/<eval-id>/compiled/` and writes its `result.json` last. Every run then builds with `COMPILED_DIR` set to its `files/`, so the agent's `COPY --from=compiled . ${COMPILED}` brings them in. The compile's `result.json` holds a sha256 of `compile.md` and the eval's `skills/`. If they change, `run` renames `compiled/` to `compiled-<date>/` and compiles again.

If the eval has a `skills/` folder, every build of the agent, for `run`, the compile and `validate`, sets `SKILLS_DIR` to it, so an agent's `COPY --from=skills . <dir>` brings the eval's opencode skills in. Otherwise the `skills` context is empty.

1. `run` hands the agent `task.md` without its frontmatter, as a compose config copied into the container. The org container keeps every POST in its own `/output`.
2. When the agent exits, `run` stops the org and copies `/workdir`, zipped as `workdir.zip`, `/turns.jsonl` and the org's `/output` into the run's folder. If the agent exited without error, it writes `result.json` there and copies it to `runs/results/`.
3. `judge` runs locally, not in a container, on the latest run that has a `result.json`. It unzips a copy of the workdir, runs the checks there with `OUTPUT` set to the run's absolute `output/` path, scores against `judge.yaml` and merges the score and every answer into the run's `result.json` and its copy in `runs/results/`.
