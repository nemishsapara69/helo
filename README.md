<picture>
  <img src="client/public/brand/logo.png" alt="Helo's waving mascot" width="95">
</picture>

# Helo

Helo is an adults-only platform for one-to-one video, audio, and text chat with shared-interest matchmaking, optional translation, and moderation tools.

## Run with Docker

Install Docker with the Compose plugin. From the repository root, run the setup script to create `.env` from `.env.example` and generate a `JWT_SECRET`, then start Compose. It restores `db-state/active/` when present and otherwise applies the immutable demo seed.

```bash
./scripts/setup-env.sh
docker compose up -d --build
```

| Open | Service |
|---|---|
| [localhost:8080](http://localhost:8080) | Next.js website |
| [localhost:8080/health/ready](http://localhost:8080/health/ready) | Node.js API readiness |
| [localhost:8080/api/python/docs](http://localhost:8080/api/python/docs) | FastAPI Swagger UI |
| [localhost:8080/logs](http://localhost:8080/logs) | Password-protected live JSON logs |

Save or reset the complete database state with `npm run db:save` / `npm run db:reset` (or the scripts directly).

Sign in as `demo001@example.test` with `HeloDemo!2026`. There are 150 fictional accounts (`demo001` through `demo150`), sample stories, and friendships. For matchmaking, open two browser sessions and sign in with two demo accounts.

PostgreSQL, MongoDB and Qdrant store live data in Docker volumes. `scripts/db-save.sh` exports a shareable snapshot to `db-state/active/` plus `db-state/backups/<timestamp>/`; `scripts/db-reset.sh` wipes volumes and boots from `db-state/seed/`. Keep private user data out of committed snapshots. [Database runbook](docs/RUNBOOK.md#database-operations)

For DBeaver, connect to PostgreSQL at `localhost:55432` with database `helo`,
user `helo`, and the `.env` password. See [the DBeaver guide](docs/DATABASE_DBEAVER.md).
The live log viewer uses `LOGS_ACCESS_KEY` from `.env`; enter either configured
key at `/logs`. Logs arrive as raw JSON without a refresh.

## Repository layout

| Directory | Contents |
|---|---|
| `client/` | Next.js App Router, React, Tailwind, and brand assets |
| `server/node-server/` | Express and Socket.IO API in TypeScript |
| `server/python-server/` | FastAPI application and Swagger UI |
| `shared/` | Shared TypeScript contracts and constants |
| `db/` | PostgreSQL migrations and immutable SQL fixtures |
| `db-state/` | Shareable active snapshots and immutable seed metadata |
| `infra/` | Caddy gateway configuration |
| `e2e/` | Playwright tests and dependencies |
| `scripts/` | Setup, backup, restore, and quality commands |

Caddy exposes one public port. The website owns page routes. Node.js handles `/api/*`, `/socket.io/*`, and `/health/*`. FastAPI owns `/api/python/*`. Compose reads the root `.env` for configuration.

## Check a change

```bash
npm --prefix server/node-server ci
npm --prefix client ci
npm --prefix e2e ci
node scripts/check-file-size.mjs
npm --prefix server/node-server run typecheck
npm --prefix client run typecheck
npm --prefix server/node-server test
npm --prefix client test
```

GitHub Actions runs TypeScript and file-length checks, Node and frontend tests, FastAPI tests, Playwright, and a Compose smoke and restore drill.

Ubuntu local completion runbook:

```bash
npm install
./scripts/setup-env.sh
docker compose up --build
./scripts/verify-e2e.sh
```

- [Next.js client](client/README.md)
- [Node.js service](server/node-server/README.md)
- [FastAPI service](server/python-server/README.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API reference](docs/API.md)
- [Database](db/README.md)
- [Generated database schema](docs/DATABASE.md)
- [User plans and permissions](docs/UserPlan.md)
- [Testing](docs/TESTING.md)
- [Operations](docs/RUNBOOK.md)
- [Seed user credentials](docs/test-users.txt)
- [QA report](docs/raw_docs/QA_BUG_REPORT.md)
- [Mascot PNG](client/public/brand/logo.png) and [reusable lettering SVG](client/public/brand/wordmark.svg)
