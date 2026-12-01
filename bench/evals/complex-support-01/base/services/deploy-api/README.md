# deploy-api

Accepts deploy uploads, queues builds and promotes finished builds to production.

- `POST /deploys` with a site id and a tarball starts a deploy.
- `GET /deploys/:id` returns its state: `queued`, `building`, `ready`, `failed` or `live`.
- `POST /deploys/:id/promote` makes a ready deploy live; the previous live deploy stays available for rollback.

Builds run at most `BUILD_CONCURRENCY` at a time per account (default 3).
