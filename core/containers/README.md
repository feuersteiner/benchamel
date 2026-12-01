# Containers

`compose.yaml` starts every container. One run is one compose project. Host paths come from `AGENT_DIR` and `EVAL_DIR`.

- `agent/`: the `benchamel` base image. Every agent variant builds `FROM benchamel`. Compose builds it first through the build-only `base` service.
- `org/`: the organisation's apps, each served as a REST API and an MCP server, run on the stock `oven/bun` image.

## How a run gets out of its containers

No container writes to the host: inputs are read-only mounts or copied in, and the CLI copies outputs out of the stopped containers, then runs `docker compose down -v`. Images stay cached. The run's folder on the host, `runs/private/<agent-id>/<eval-id>/<run-id>/`, is the handoff.

1. `run` hands the agent `task.md` without its frontmatter, as a compose config copied into the container. The org container keeps every POST in its own `/output`.
2. When the agent exits, `run` stops the org and copies `/workdir`, zipped as `workdir.zip`, `/turns.jsonl` and the org's `/output` into the run's folder. If the agent exited without error, it writes `result.json` there and copies it to `runs/results/`.
3. `judge` runs locally, not in a container, on the latest run that has a `result.json`. It unzips a copy of the workdir, scores against `judge.yaml` and merges the score and every answer into the run's `result.json` and its copy in `runs/results/`.
