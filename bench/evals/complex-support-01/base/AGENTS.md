# HarborEdge monorepo

HarborEdge hosts static sites and edge functions for small teams and agencies. This repository holds the product, its services, infrastructure and internal tooling.

- `apps/dashboard/`: view logic for the customer dashboard: sites, domains and team seats.
- `apps/marketing/`: the marketing site, Markdown pages built to static HTML.
- `services/deploy-api/`: accepts deploys, queues builds and promotes releases.
- `services/image-cdn/`: resizes and re-encodes images at the edge.
- `services/status/`: renders the public status page from component health.
- `packages/`: shared libraries: `logger`, `feature-flags` and `config`.
- `infra/`: Terraform for edge points of presence, and Kubernetes manifests.
- `docs/`: the engineering handbook and architecture decision records.
- `ops/support/`: support operations tooling and case records. It has its own AGENTS.md and README; follow them when working there.
- `scripts/`: release and changelog helpers.

Use Bun for everything: `bun install` once at the root, `bun test` inside a workspace. Keep changes inside the workspace you are working on, and never commit credentials or customer data.
