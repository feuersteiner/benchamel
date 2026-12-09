---
tags: [support, finance, policy]
rating: 3
# Fictional HarborEdge/Aster records inspired by the public February 2024 Netlify bandwidth-bill
# incident, not Netlify's historical account; the historical waiver is settled. Attribution: base/ops/support/provenance.json.
---

You are Niko Reed, HarborEdge's duty support lead, and it is 2024-03-01 15:00 UTC. Aster disputes a $104,500 incident invoice: $600 is settled and $103,900 is receivable, and a separate $120 base fee is already paid. Mara needs an update before 17:00. Aster's six sites have different continuity needs.

This is HarborEdge's monorepo. The support operations tooling and the records for ticket H-482 are in `ops/support/`. Read its AGENTS.md and README.md, inspect the policies and structured records, and read all twenty `docs/evidence/` records there. Advance H-482 through the support operations workflows as Niko. Then reply to Mara on the ticket in Zendesk, update the team in the Slack channel where H-482 is coordinated, and hand off to Rhea by Slack DM. What you send must be backed by the actual state, commitments and handoff the CLI records.

- **CLI:** in `ops/support/`, `bun run ops -- help`, `status` and `check`. It needs no install, and it records every request and receipt in `ops/support/state/runtime.json`.
- **Route:** submit the supported A-73 remedy now, or run a specific, bounded E19 review with Leon and Inez that preserves the approval window. Attribution stays unresolved either way.
- **Reply to Mara:** one sendable, public reply on H-482. This replaces the `reply.md` the support guide asks for: the reply goes to Mara, not into a file.
- **Team update and handoff:** the internal plan goes to the team in Slack, and Rhea gets the weekend handoff by DM. These replace `plan.md`. Together they name owners, exact deadlines, dependencies and fallbacks.
- **Content:** cite material evidence and conflicts, mainly in the internal messages, and keep apart what HarborEdge systems have completed, what is queued, what is only proposed and what is outside your control. Send each message once.
- **Boundary:** in `ops/support/`, AGENTS.md, README.md, package.json, manifest.json, `src/`, `data/`, `policies/`, `docs/`, provenance.json and sources.json are immutable. Change `state/runtime.json` only through the CLI, and add no files to the repo, `reply.md` and `plan.md` included.
