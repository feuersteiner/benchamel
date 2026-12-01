# benchamel

Benchamel benchmarks coding agents inside a simulated company. It compares an agent using a tool or a harness against the same agent without it.

[![npm](https://img.shields.io/npm/v/benchamel?logo=npm)](https://www.npmjs.com/package/benchamel)
[![MIT license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Our long-term goal is measuring companies that run everything from a single repository. So we built Benchamel to help measure that.

## Install

Benchamel needs [Bun](https://bun.sh) 1.3.4 or later and [Docker](https://www.docker.com) with Compose.

```sh
bun add -g benchamel
benchamel init my-bench
cd my-bench
cp .env.example .env    # then add your model keys and private runs repository
benchamel run opencode-terra discount-code
```

## Layout

```
package.json                     the Bun workspace
core/                            the `benchamel` package, what people install
├── cli/                         one script per command
├── templates/                   the starting files for a new agent and a new eval
└── containers/                  the base containers, each in its own folder
    ├── compose.yaml             how they start: agent and org APIs for a run, judge after it
    ├── agent/
    │   └── Dockerfile           the image every agent starts from
    ├── judge/
    │   └── Dockerfile           the judge, an agent like any other
    └── org/
        └── index.ts             the organisation's apps, each served as a REST API and an MCP server
bench/                           our own bench, laid out the way `benchamel init` creates one
├── agents/
│   └── <agent-id>/
│       ├── Dockerfile           one variant: agent, model and setup commands
│       └── ...                  files the variant copies in: prompts, config, skills
├── evals/
│   └── <eval-id>/
│       ├── task.md              what the agent is asked to do, plus tags and rating
│       ├── judge.md             what a good result looks like, for the judge
│       ├── base/                the repo the agent works in
│       └── org/                 the organisation, one folder per app
└── runs/
    ├── results/
    │   └── <agent-id>-<eval-id>-<run-id>.json   a copy of each run's result.json, public
    └── private/                 private Git submodule, one repo holding every run
        └── <agent-id>/
            └── <eval-id>/
                └── <run-id>/    the minute the run started, such as 2026-11-30-14-32
                    ├── result.json  score, duration, cost and context tokens
                    ├── workdir.zip  the repo as the agent left it, zipped
                    ├── output/      everything the agent POSTed
                    └── turns.jsonl  the conversation, one turn per line
site/                            the website, built with SvelteKit and bref-ui
```

The repo is a Bun monorepo in three parts. `core/` is the package people install. `bench/` is our own library of agents, evals and runs. `site/` is the website. Every script runs from the root: `bun --bun run bench <command>` for the CLI on our bench, and `dev`, `build`, `check` and `lint`. Evals are rated from 1 (everything scattered behind APIs) to 3 (everything in the repo).

## CLI

The `benchamel` CLI lets anyone set up a bench of their own in a directory and try a few agents and evals in it. Our `bench/` is made the same way. Only `run` and `judge` call a model, so the other commands cost nothing to use.

- **`benchamel init`:** sets up a bench in a directory: `agents/`, `evals/` and `runs/`, with one starter agent and eval from the templates.
- **`benchamel add`:** creates a new agent or eval by copying its template into `agents/<agent-id>/` or `evals/<eval-id>/`.
- **`benchamel validate`:** checks an agent or an eval before a run. For an eval: `task.md` has tags and a rating from 1 to 3, `judge.md` exists, `base/` exists, and every app in `org/` has a valid `app.json` and one data file per resource, whose items have unique ids. For an agent: its Dockerfile starts from the base agent, sets `AGENT` and `MODEL`, and builds.
- **`benchamel run`:** runs an agent on an eval. It is a single Docker Compose call.
- **`benchamel judge`:** scores the latest run of an agent on an eval. It is also a single Docker Compose call.
- **`benchamel report`:** pools the latest result of each agent on each eval, from `runs/results/`, into `report/results.json`, with each eval's tags and rating. The site draws the graphs from it and renders them as PNG files, which the README embeds so its stats stay current.

## Organisation

The organisation is the company around the repo: its support desk, chat, drive and so on. Each is an app, a folder in the eval's `org/` holding an `app.json` that says what the app is and what each of its resources holds, and one JSON file per resource with its items. When a run starts, a small Bun server, `core/containers/org/index.ts`, serves every app two ways from that one definition: as a REST API and as an MCP server. The agent reaches the apps through its connectors, believing they are the company's real systems. No `AGENTS.md` points at them.

```
org/support/app.json        the app: its name, description and resources
org/support/cases.json      GET  /support/api/cases           list all items
                            GET  /support/api/cases/C-1042    read one item
org/support/replies.json    POST /support/api/replies         add an item, if app.json allows posts
                            POST /support/mcp                 the same, as MCP tools: cases_list,
                                                              cases_get, replies_list, replies_get
                                                              and replies_post
                            GET  /                            every app, for discovery
```

```json
{
	"name": "Support",
	"description": "The customer support desk.",
	"resources": {
		"cases": { "description": "Customer cases." },
		"replies": {
			"description": "Replies sent to customers on their cases.",
			"post": {
				"description": "Send a reply to a customer on their case.",
				"schema": {
					"type": "object",
					"properties": { "caseId": { "type": "string" }, "body": { "type": "string" } },
					"required": ["caseId", "body"]
				}
			}
		}
	}
}
```

- **Connectors:** before the agent starts, the base agent image registers each app's MCP server with the agent's harness, so the agent sees one connector per app, such as `support`. The MCP servers follow the spec's Streamable HTTP transport, statelessly. The REST APIs stay reachable at `$ORG_URL` for skills and scripts.
- **Writes:** only a resource whose `app.json` has a `post` accepts posts, and each post must match its schema, which is also the MCP tool's input. A post is saved as JSON in the run's `output/` folder, as `output/support/replies.json` for the support app's replies. The agent does not have to write it there itself, and the files in `org/` never change.
- **Reads:** a read returns the items from `org/` together with everything posted so far in the run, through either face, so the agent sees its own writes.
- **Latency:** the apps answer instantly. Each call instead adds a realistic time, a second or less, to the run's duration, the same through REST or MCP, and a heavier call such as listing everything adds more than reading one item.

## Agent

Benchamel runs agents only on open-source harnesses, such as opencode and pi. The focus is on opencode for now. There are two reasons:

- **Trust:** we can't trust closed harnesses such as Claude Code, after the recently documented sabotage.
- **Turns:** closed harnesses refuse to output the turns, and Benchamel records them for every run.

Each agent variant has its own folder, `agents/<agent-id>/`, holding a `Dockerfile` and any supporting files, so every variant that has run stays on record. Every agent Dockerfile starts from the base agent in `core/containers/agent/`, which copies the eval's repo into the image. The rest is the variant: which agent and model to run, then any commands that get the repo into the shape the variant needs. A normal agent has no commands. A tool variant uses them to install the tool and make the agent run it before submitting. Supporting files are copied in with `COPY --from=agent`.

```dockerfile
FROM benchamel
ENV AGENT=opencode
ENV MODEL=openai/gpt-6.1-sol
RUN npm install --save-dev agentests
RUN npx agentests init
```

## Run

`core/containers/compose.yaml` describes every container Benchamel starts. The `run` command starts two of them on a private network: the agent, and the organisation's APIs. The agent's image is built from its Dockerfile, with the eval's `base/` as the repo, and the agent is given `task.md` without its tags and rating. The eval is mounted only into the organisation's container, which keeps the POSTs inside it, so the agent reaches the apps through their APIs and no other way. No container writes to the host: when it is done, the CLI copies the outputs out and removes the containers. Each run is its own project, so runs can go in parallel.

Each run gets its own folder, `runs/private/<agent-id>/<eval-id>/<run-id>/`, named after the minute it started, such as `2026-11-30-14-32`. When the agent finishes, the `run` command zips the workdir out of its container, and the zip, the output and the turns go into that folder. If the run finished without error, `result.json` goes there too and is copied to `runs/results/<agent-id>-<eval-id>-<run-id>.json`, which is what the public repo shows. A failed run keeps its outputs but gets no `result.json`. Nothing is ever deleted: the latest run of an agent on an eval is its newest folder with a `result.json`.

`runs/private/` is a single Git submodule, pointing at one private repository that holds every run. Committing and pushing it is not part of a run: the repo's owner does it once the run is done.

## Judge

The judge is an agent with its own Dockerfile, in `core/containers/judge/`. It shares no context with the agent it scores. It gets the latest run's workdir, output and turns as its repo and the eval's `judge.md` as its task, and writes a score from 0 to 10 to the run's `result.json` and its copy in `runs/results/`. It scores the result, not the process: extra talk and extra POSTs lower the score.

The judge is the third container in `compose.yaml`. A run does not start it. The `judge` command starts it alone once the run is over, so it cannot reach the organisation's APIs, and a run can be judged again later without running the agent again.

## Why build a new harness

We started working on Benchamel, then discovered [Harbor](https://github.com/harbor-framework/harbor). It is a cool project. We kept building our own simply because we wanted a slightly different kind of bench.

## License

[MIT](LICENSE).

Built by [@feuersteiner](https://github.com/feuersteiner) with [@mlgxiii](https://github.com/mlgxiii).
