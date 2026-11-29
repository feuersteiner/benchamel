# benchamel

Benchamel benchmarks coding agents inside a simulated company. It compares an agent using a tool or a harness against the same agent without it.

Our long-term goal is measuring companies that run everything from a single repository. So we built Benchamel to help measure that.

## Layout

```
package.json                 the `run` and `judge` commands, each a Docker Compose call
tooling/                     the scripts behind the `benchamel` CLI
├── report.ts                pools every result.json into the graphs the README shows
└── validate.ts              checks an agent or an eval before a run
containers/                  the base containers, each in its own folder
├── compose.yaml             how they start: agent and org APIs for a run, judge after it
├── agent/
│   └── Dockerfile           the image every agent starts from
├── judge/
│   └── Dockerfile           the judge, an agent like any other
└── org/
    └── org.ts               the organisation's APIs, a single Bun script
agents/
└── <agent-id>/
    ├── Dockerfile           one variant: agent, model and setup commands
    └── ...                  files the variant copies in: prompts, config, skills
evals/
└── <eval-id>/
    ├── task.md              what the agent is asked to do, plus tags and rating
    ├── judge.md             what a good result looks like, for the judge
    ├── base/                the repo the agent works in
    └── org/                 the organisation, one JSON file per API
runs/
└── <agent-id>/
    └── <eval-id>/
        ├── result.json      score, duration, cost and context tokens
        └── private/         private Git subrepo, one branch per run
            ├── workdir.zip  the repo as the agent left it, zipped
            ├── output/      everything the agent POSTed
            └── turns.jsonl  the conversation, one turn per line
```

Evals are rated from 1 (everything scattered behind APIs) to 3 (everything in the repo). There are no scripts around Docker: `run` and `judge` are Docker Compose commands in `package.json`.

## Organisation

The organisation is the company around the repo: support cases, a drive of documents, chats and directives. Each one is a single JSON file in the eval's `org/` folder, holding a list of items. When a run starts, a single Bun script, `containers/org/org.ts`, serves each file as an HTTP API, and the agent queries it through its connectors, believing it is the company's real system. No `AGENTS.md` points at them.

```
org/support.json      GET  /api/support          list all items
                      GET  /api/support/C-1042   read one item
                      POST /api/support          add an item
org/drive.json        /api/drive
org/chats.json        /api/chats
org/directives.json   /api/directives
```

- **Writes:** a POST, such as a reply to a support case, is saved as JSON in the run's `private/output/` folder, as `support.json` for `/api/support`. The agent does not have to write it there itself, and the files in `org/` never change.
- **Reads:** a GET returns the items from `org/` together with everything posted so far in the run, so the agent sees its own writes.
- **Latency:** the APIs answer instantly. Each call instead adds a realistic time, a second or less, to the run's duration, and a heavier call such as listing everything adds more than reading one item.

## Agent

Benchamel runs agents only on open-source harnesses, such as opencode and pi. The focus is on opencode for now. There are two reasons:

- **Trust:** we can't trust closed harnesses such as Claude Code, after the recently documented sabotage.
- **Turns:** closed harnesses refuse to output the turns, and Benchamel records them for every run.

Each agent variant has its own folder, `agents/<agent-id>/`, holding a `Dockerfile` and any supporting files, so every variant that has run stays on record. Every agent Dockerfile starts from the base agent in `containers/agent/`, which copies the eval's repo into the image. The rest is the variant: which agent and model to run, then any commands that get the repo into the shape the variant needs. A normal agent has no commands. A tool variant uses them to install the tool and make the agent run it before submitting. Supporting files are copied in with `COPY --from=agent`.

```dockerfile
FROM benchamel
ENV AGENT=opencode
ENV MODEL=openai/gpt-6.1-sol
RUN npm install --save-dev agentests
RUN npx agentests init
```

## Run

`containers/compose.yaml` describes every container Benchamel starts. The `run` command starts two of them on a private network: the agent, and the organisation's APIs. The agent's image is built from its Dockerfile, with the eval's `base/` as the repo, and the agent is given `task.md`. The `org/` folder and the run's output folder are mounted only into the organisation's container, so the agent reaches them through the APIs and no other way. Each run is its own project, so runs can go in parallel.

When the agent finishes, the `run` command zips the workdir out of its container. The zip, the output and the turns go into the run's `private/` folder, which is a Git submodule. Every run's `private/` points at the same private repository, on its own branch named `<agent-id>/<eval-id>`. The public repo holds only `result.json` and a pointer to that branch. Committing and pushing `private/` is not part of a run: the repo's owner does it once the run is done.

## Judge

The judge is an agent with its own Dockerfile, in `containers/judge/`. It shares no context with the agent it scores. It gets the run's `private/` folder as its repo and the eval's `judge.md` as its task, and writes a score from 0 to 10 to `result.json`. It scores the result, not the process: extra talk and extra POSTs lower the score.

The judge is the third container in `compose.yaml`. A run does not start it. The `judge` command starts it alone once the run is over, so it cannot reach the organisation's APIs, and a run can be judged again later without running the agent again.

## Tooling

The scripts in `tooling/` make up the `benchamel` CLI. None of them calls a model, so they cost nothing to use.

- **`benchamel report`:** pools every `result.json` under `runs/` and draws the graphs as PNG files, which the README embeds so its stats stay current.
- **`benchamel validate`:** checks an agent or an eval before a run. For an eval: `task.md` has tags and a rating from 1 to 3, `judge.md` exists, `base/` exists, and every file in `org/` parses and has unique ids. For an agent: its Dockerfile starts from the base agent, sets `AGENT` and `MODEL`, and builds.

## Why build a new harness

We started working on Benchamel, then discovered [Harbor](https://github.com/harbor-framework/harbor). It is a cool project. We kept building our own simply because we wanted a slightly different kind of bench.
