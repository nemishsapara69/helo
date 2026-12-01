# Helo repository guide

## Product and architecture

Helo is an adults-only one-to-one video, audio, and text chat application.
The repository is a small monorepo:

- `client/`: Next.js 16, React, Tailwind, Socket.IO browser client.
- `server/node-server/`: Express, Socket.IO, PostgreSQL repositories, auth,
  admin, and MongoDB durable match/chat history.
- `server/python-server/`: FastAPI health boundary and Qdrant ownership.
- `shared/`: TypeScript contracts shared by client and Node.
- `db/migrations/`: append-only PostgreSQL migrations.
- `db/seed/`: immutable SQL seed fixtures.
- `db-state/seed/`: seed-state metadata; `db-state/active/`: shareable live snapshots.
- `infra/caddy/`: the single public gateway for HTTP and WebSocket traffic.
- `e2e/`: Playwright browser tests.

## Runtime topology

The gateway is the public entrypoint. It routes `/api/*`, `/health/*`, and
`/socket.io/*` to Node; `/api/python/*` to FastAPI; and page routes to Next.js.
Inside Compose, services use names such as `postgres`, `mongo`, `qdrant`, and
`redis`, never `localhost`.

PostgreSQL is published for local DBeaver access on `POSTGRES_HOST_PORT`
(default `55432`). MongoDB and Qdrant are internal application services; use
the provided Compose helpers for their snapshots.

## Data ownership and lifecycle

- PostgreSQL owns users, auth, stories, reports, consent, audit, and admin data.
- MongoDB owns match sessions and messages when `CHAT_PERSISTENCE=true`.
- Qdrant is configured and health-checked by the Python service.
- On fresh boot, `db-state/active/` has priority over `db-state/seed/`.
- `./scripts/db-save.sh` exports PostgreSQL, MongoDB, and Qdrant state.
- `./scripts/db-reset.sh` removes volumes and boots from the clean seed.
- Never overwrite `db-state/seed/` during app usage and never commit private data.

## Operations and security

Logs are JSON lines. Set `LOG_LEVEL` for server verbosity. The live operations
log stream is available at:

- `GET /api/ops/logs?access_key=...`
- `GET /api/ops/logs/stream?access_key=...` (SSE)
- browser viewer: `/logs`

The access keys come from comma-separated `LOGS_ACCESS_KEY` values in `.env`.
Do not put these keys in source, Postman collections, screenshots, or commits.
Query-string keys are redacted by the request logger. The stream is bounded in
memory and is for live debugging, not long-term log retention.

## Required development workflow

1. Read the relevant service README, route implementation, tests, and Postman
   request before changing an API contract.
2. Keep TypeScript strict and Python typed. Prefer small modules and repository
   boundaries over direct database calls from handlers.
3. Add a regression test for every bug or route behavior change. Database tests
   must use mocks when a live database is not required.
4. Use `apply_patch` for edits. Preserve unrelated worktree changes.
5. Keep files within the limits enforced by `node scripts/check-file-size.mjs`.
6. Update `CURRENT_DATABASE.md`, Postman files, README/runbooks, and this guide
   when configuration, routes, schemas, or operations change.

## Verification commands

```bash
docker compose config
node scripts/check-file-size.mjs
npm --prefix server/node-server run typecheck
npm --prefix server/node-server test
(cd server/python-server && python3 -m pytest -q)
npm --prefix e2e test
./scripts/verify-e2e.sh
```

The host Python 3.14 installation may crash inside AnyIO teardown; use the
Python 3.12 Compose image or a Python 3.12 virtual environment for the full
FastAPI test suite. Record any environment-only limitation in
`docs/raw_docs/QA_BUG_REPORT.md`.
