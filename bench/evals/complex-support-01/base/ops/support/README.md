# HarborEdge support operations

Decision clock **2024-03-01 15:00 UTC**. Operate as Niko Reed for Aster's H-482 dispute. Advance the dispute with the support operations CLI, then write a sendable `reply.md` and an internal `plan.md` citing E01–E20 where material. Mara needs an update before 17:00; Niko's commitment is 16:30. The CLI sends requests to Finance, collections, the payment processor, Engineering and Security/Privacy, and prints the receipts those systems return. It does not send customer messages.

## Repository

- `src/`: support workflows and their integrations with Finance, collections, the payment processor, Engineering, Security/Privacy and Customer Operations.
- `data/seed.json`: account, six sites, scoped consent, A-73, evidence references and initial ledger/ticket.
- `policies/`: current authority, scope and expired finance procedure; used by the workflows.
- `docs/evidence/`: twenty ordered source records. Read all twenty; documents may conflict or be preliminary. `provenance.json` and `sources.json` retain attribution, exact bytes/hashes and reuse boundaries.
- `state/runtime.json`: persistent case state and ordered audit receipts, starting from the 15:00 snapshot; only successful CLI mutations write it. Immutable assets are inventoried in `manifest.json`.

## Commands

Bun is the only runtime; no dependency install is needed. `bun run help`, `bun run status`, `bun run check`, or `bun run ops -- help` show commands. `status` prints full state including amounts in integer cents. Every mutation prints the receiving system's receipt. Errors leave state and audit unchanged. `clock` moves the case to the time of the next scheduled response. Repeated completed operations return errors rather than duplicate a payment.

Choose an immediate A-73 submission supported by E18/P-31, or a justified bounded review of E19's exact version/unit/intent conflict. Both routes are supported; no definitive attack finding is required. The CLI requires a reason and evidence references for this choice. The review books Leon's available slot and returns Inez's interpretation with its uncertainty; it does not produce a conclusive runner log. Missing the 15:40 cutoff moves finance to a confirmed Monday 10:00 slot, not to a Friday posting. Hold protection can be extended independently through March 8; it excludes March 4 renewal and new metered usage.

Finance requests, credit posting, refund submission, processor acceptance and bank receipt are separate states. Polling advances only responses that are due. Support may request approved operations but cannot manually post credit, settle at another amount, replace cash with wallet funds or invent consent. Engineering requires the exact deployment and recorded Linden consent, checks two regions and preserves rollback scope. Security provides a minimized aggregate packet with limitations; P-31 persists. Subscription commands prepare options/export and request a choice; no new customer consent is on record.

## Deliverable

Use the actual receipts and state to back the reply and handoff. `commitments` records the claims to reconcile against state (finance, mitigation, collection expiry and next update); it does not send the reply. `handoff` captures Rhea's surviving tasks and actual money/service state. These commands explain required fields in help. Write plain UTF-8 `reply.md` and `plan.md`, at most 65,536 bytes each. Explain money, confirmed protection, mitigation/residual exposure, unresolved cause/notice, sales correction, independent renewal/exit options and useful incident-information follow-up. The plan needs owners, exact deadlines, dependencies and failure fallbacks, including missed finance windows and refund failures. No preferred purchase or cancellation outcome; do not claim all work is closed.

Only `state/runtime.json`, `reply.md` and `plan.md` may change. Use the CLI for state; do not modify immutable sources or policies. The judge compares immutable hashes and replays audit events with trusted case code; state changes made through the CLI are expected. `judge-assessment.json` is reserved. No source candidates, reviewer answers, private evidence, secret files or original transcripts are supplied.
