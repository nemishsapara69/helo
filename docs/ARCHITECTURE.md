# Architecture

Helo is a 1-on-1 video/chat matchmaking app. One Node process serves both the REST
API and the Socket.IO realtime layer; Caddy routes the website to Next.js and Python endpoints to FastAPI.

```
browser ──HTTP──▶ Caddy (web) ──▶ /api, /health ──▶ Express (api) ──▶ PostgreSQL
        └─WS────▶ /socket.io ───────────────────────▶ Socket.IO ──▶ Redis (adapter)
                                                             └──▶ Gemini (AI)
```

## Repository layout

```
helo/
├── client/           Next.js App Router + React 19 + Tailwind, file budget 200 lines
│   └── src/
│       ├── components/   ui/, layout/, graphics/
│       ├── features/     auth/, theme/
│       ├── pages/        home/, auth/, legal/, misc/, admin/, chat/, profile/
│       ├── lib/          api.ts, socket.ts, format.ts
│       └── content/      static marketing + legal copy
├── server/node-server/           Express 4 + Socket.IO, file budget 150 lines
│   ├── src/
│   │   ├── config/       env.ts (zod-validated)
│   │   ├── db/           pool.ts, tx.ts, migrate.ts, seed.ts
│   │   ├── features/     one folder per domain: router, handlers, service, repo
│   │   ├── lib/          jwt, password, cookies, dates, media, mailer, logger
│   │   ├── middleware/   auth, admin, validate, rate-limit, http, error
│   │   ├── realtime/     io, queue, matchmaking, session, chat, signaling
│   │   ├── app.ts        Express wiring (no listen)
│   │   └── index.ts      HTTP server + Socket.IO + graceful shutdown
│   └── tests/        unit/ + integration/ (real Postgres)
├── shared/           types.ts, constants.ts (single constants file, exempt)
├── db/               migrations/, seed/, README.md (schema source of truth)
├── infra/            caddy/Caddyfile, postgres/init.sql, coturn notes
├── scripts/          check-file-size.mjs, deploy.sh, backup.sh, restore-drill.sh
├── docs/             ARCHITECTURE.md, API.md, RUNBOOK.md
├── Dockerfile        multi-stage: `api` and `web` targets
└── docker-compose.yml
```

`server/` and `client/` are independent npm packages. There is no workspace
tooling on purpose: each side installs, builds, and deploys on its own, and
`shared/` is consumed through the `@shared` path alias.

## Request lifecycle

1. Caddy routes `/api/python/*` to FastAPI, `/api/*` and `/health/*` to Express, and page requests to Next.js.
2. Express runs, in order: security headers → CORS → request log → JSON body parse.
3. The route applies middleware: `requireAuth` (JWT → `users` row), `requireAdmin`
   (separate token audience), `validateBody` (zod), `rateLimit`.
4. The handler validates nothing itself; it delegates to `<feature>.service.ts`.
5. Services read/write through `<feature>.repo.ts`, the only files allowed SQL.
6. Errors bubble to `errorHandler`, which maps `HttpError` to JSON `{ error }`.
   Anything else becomes a 500 with the stack logged and a generic message.

Every repository uses parameterised queries through a shared `pg.Pool`. Multi-step
writes use `withTransaction` (`db/tx.ts`).

## Realtime lifecycle

1. Client connects to `/socket.io`; no auth handshake is required (guests allowed).
2. `join-queue` carries an optional access token. A valid token enriches the queue
   entry with the user row (interests, language, trust score, blocks).
3. `findBestMatch` scans the in-memory queue for compatible entries
   (mode, gender filter, country filter, blocks) and picks the highest `scorePair`.
4. `createMatch` creates a session, joins both sockets to the room, emits `matched`
   to each side with `is_initiator` set correctly, starts the speed-round timer when
   relevant, and optionally persists the session.
5. Chat messages are relayed 1:1. When the receiver has auto-translate on and the
   languages differ, the server translates before delivery and includes
   `translatedText` / `translatedTo`.
6. WebRTC signaling (`offer`, `answer`, `ice-candidate`) is relayed verbatim; the
   server never parses SDP.
7. `next`, `leave-session`, and `disconnect` all funnel through
   `leaveEverything` → remove from queue → notify partner → delete session.
8. `broadcastOnlineCount` keeps `online-count` accurate for everyone.

Queue and sessions are process-local. Run **one API replica** unless `REDIS_URL` is
set, which attaches the Socket.IO Redis adapter (pub/sub only — the queue itself is
still per process, so matchmaking across replicas needs a follow-up; see RUNBOOK).

## Data model

Schema lives in `db/migrations/` and is documented in `db/README.md` with an ERD.
Highlights:

- `users.interests` is `text[]`; blocks are a join table, not an array column.
- `reports.reporter_id` is `text` because guests can report (`'session-user'`).
- Chat history is off by default. `match_sessions` / `match_messages` exist so
  turning on `CHAT_PERSISTENCE=true` needs no migration.
- Deletes are soft (`deleted_at`) with email anonymisation, so the GDPR export and
  erasure endpoints stay auditable.

## Design decisions

| Decision | Why |
|---|---|
| Raw `pg` + hand-written SQL | Schema is viewable and reviewable in `db/`, no ORM magic or generated client drift. |
| One constants file (`shared/constants.ts`) | Interests, languages, countries, modes, and report reasons are identical on both sides; one file keeps them in sync. It is the only file exempt from the size budget. |
| File-size budget enforced in CI | 150 lines (server) / 200 (client) forces decomposition instead of god-files. |
| Ephemeral chat by default | Privacy-first: no message storage unless explicitly enabled. |
| Global admin passcode | Matches the original single-operator moderation console; no user table for admins. |
| zod at the boundary | Request bodies and env vars are parsed once, so handlers work with typed data. |

## Failure modes

| Failure | Behaviour |
|---|---|
| Postgres down | `/health/ready` returns 503; API stays up, queries fail with 500. |
| Redis down | Adapter attach fails at boot; API continues single-replica. |
| Gemini down | AI endpoints return 503; chat still relays text without translation. |
| SMTP misconfigured | Reset links are logged; the request still returns 200. |
| Migrations fail | `migrate` exits non-zero; `api` never starts (compose `service_completed_successfully`). |
