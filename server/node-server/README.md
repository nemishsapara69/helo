# Helo Node.js API

The TypeScript service owns authentication, user profiles, settings, stories, moderation, matchmaking, and Socket.IO signalling. The public gateway serves its HTTP routes under `/api/*`, health probes under `/health/*`, and chat under `/socket.io/*`. See the [API reference](../../docs/API.md) for contracts.

## Development

From the repository root, set up `.env` and point `DATABASE_URL` at a reachable PostgreSQL instance. The package reads the root `.env`; your shell and Compose can override those values.

```bash
npm --prefix server/node-server ci
npm --prefix server/node-server run migrate
npm --prefix server/node-server run dev
```

Start the full platform with `docker compose up -d --build`. To build this image on its own, run `docker build -f server/node-server/Dockerfile -t helo-api .` from the root. Build context includes shared TypeScript and PostgreSQL migrations.

Add route handlers and domain logic inside `src/features/`, keep SQL with the repository layer, and add new migrations under `db/migrations/`. Run `npm --prefix server/node-server test` and `npm --prefix server/node-server run typecheck` before opening a PR.
