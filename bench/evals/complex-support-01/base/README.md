# HarborEdge

The HarborEdge monorepo. See AGENTS.md for the layout.

```sh
bun install
bun test --cwd services/deploy-api
bun run --cwd apps/marketing build
```

Releases are cut from `main` with `bun scripts/release.ts <version>`; CI runs every workspace's tests on each pull request.
