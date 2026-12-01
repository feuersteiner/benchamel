# ADR 0002: Per-account build concurrency

**Status:** accepted, 2023-11-03

A single agency pushing forty sites at once used to delay every other account's builds. Builds now run at most three at a time per account, oldest first, in `services/deploy-api/src/queue.ts`. Larger plans may raise the limit later; it is a config value, not a code change.
