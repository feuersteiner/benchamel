# Containers

`compose.yaml` starts every container. One run is one compose project. Host paths come from `AGENT_DIR`, `EVAL_DIR` and `RUN_DIR`.

- `agent/`: the `benchamel` base image. Every agent variant and the judge build `FROM benchamel`. Compose builds it first through the build-only `base` service.
- `org/`: the organisation's APIs, run on the stock `oven/bun` image.
- `judge/`: the judge, built from the base like any agent.

## How the judge gets the agent's output

The agent and the judge never meet. The run's `private/` folder on the host is the handoff.

1. During the run, the org container writes every POST to `$RUN_DIR/private/output/`. The agent container has no host mounts.
2. When the agent exits, the `run` command copies `/workdir`, zipped as `workdir.zip`, and `/turns.jsonl` out of its container into `private/`.
3. The `judge` command starts the judge alone. It mounts `private/` read-only and copies it into its own folder, then unzips the workdir. It scores against `judge.md` and writes `result.json` in its container, and the `judge` command takes the score from there.
