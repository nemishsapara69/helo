# Testing

Helo has three test layers. Each one answers a different question, so a change
usually only needs the cheapest layer that can prove it.

| Layer | Location | Command | Answers |
|---|---|---|---|
| Unit | `server/node-server/tests/unit`, `client/src/**/*.test.ts(x)` | `npm --prefix server/node-server test` / `npm --prefix client test` | Does this function or component behave correctly in isolation? |
| Integration | `server/node-server/tests/integration` | `npm --prefix server/node-server test` | Does the HTTP or Socket.IO contract hold against a real Postgres? |
| End-to-end | `e2e/` | `npm --prefix e2e test` | Can a real browser sign up, match, chat, and manage an account? |

## What is covered

**Server unit tests** cover JWT signing, password hashing and comparison, cookie
flags and parsing, date and media-url helpers, profile-patch sanitising,
matchmaking compatibility/scoring, the queue, and the session lifecycle
(including the 60-second speed-round timer with fake timers).

**Server integration tests** boot the real Express app and a real Socket.IO
server against Postgres. They cover auth (signup, login, refresh, reset,
export, delete), users (public profile, profile patch, blocking, slug
collisions), stories, reports, consent, admin, health probes, AI error paths,
and the realtime loop: match, message relay, typing, WebRTC signalling, next,
blocks, banned members, and icebreaker failures.

**Client tests** run in jsdom with Testing Library. They cover the API client
(token injection, one-shot 401 refresh/retry, error messages, `FormData`),
formatting helpers, and the shared UI primitives.

**E2E tests** drive Chromium against a production-style build: Next.js runs the
production client and proxies `/api`, `/socket.io`, and `/health` to the test
API. The suite covers public pages and direct navigation, signup, session
restore after reload, logout/login, a two-browser match with a real message,
skip-to-next, profile editing, and data export.

## Running locally

### Unit and integration

Integration tests need Postgres. The helper migrates the schema itself; it does
not need a seed.

```bash
docker run -d --name helo-test-pg -p 55432:5432 \
  -e POSTGRES_USER=helo -e POSTGRES_PASSWORD=helo -e POSTGRES_DB=helo_test \
  postgres:17-alpine

npm --prefix server/node-server ci
npm --prefix client ci

export TEST_DATABASE_URL=postgres://helo:helo@localhost:55432/helo_test
npm --prefix server/node-server test
npm --prefix client test
```

Tests run sequentially (`fileParallelism: false`, one fork) because every
integration suite truncates the same tables between cases.

### End-to-end

```bash
npm --prefix e2e ci
(cd e2e && npx playwright install chromium)

# Postgres must be reachable. Any of these work:
docker run -d --name helo-test-pg -p 55432:5432 \
  -e POSTGRES_USER=helo -e POSTGRES_PASSWORD=helo -e POSTGRES_DB=helo_e2e \
  postgres:17-alpine
# or reuse an existing container; the setup creates helo_e2e if it is missing

# Local SMTP capture: never point these tests at a real mailbox.
docker run -d --name helo-test-mail -p 1025:1025 -p 8025:8025 axllent/mailpit:latest

npm --prefix e2e test
```

`e2e/global-setup.ts` creates the target database when needed, drops and
recreates the `public` schema, then applies every file in `db/migrations` in
order. That is the same append-only migration path production uses, so a broken
migration fails E2E as well as deploy.

The runner starts two web servers on fixed ports:

| Service | Port | Purpose |
|---|---|---|
| API (`tsx src/index.ts`) | 3100 | `NODE_ENV=test`, `DATABASE_URL=$E2E_DATABASE_URL` |
| Web (`next start`) | 4173 | production build with API proxy |

Override them with `E2E_API_PORT` / `E2E_WEB_PORT` if they clash with a local
dev server. The API and web servers are never reused, so a stale dev server on
those ports fails loudly instead of silently testing the wrong database.
The tests also require Mailpit on SMTP port 1025 and HTTP port 8025. Override
these with `E2E_SMTP_PORT` and `E2E_MAIL_API`; the API process explicitly clears
Gmail credentials so test messages are sent only to the local capture server.

Run a single file or test:

```bash
cd e2e
npx playwright test chat.spec.ts
npx playwright test -g "match in text mode"
npx playwright test --ui
```

On failure Playwright keeps a trace, screenshot, and the HTML report under
`e2e/test-results/` and `e2e/playwright-report/` (both git-ignored).

## Writing tests

- **Prefer a unit test** for pure logic and a **single integration request** for
  a route contract. Reach for E2E only when browser wiring, cookies, or two
  live sockets are the thing under test.
- **Never share mutable database state.** Integration suites call `truncateAll()`
  in `beforeEach`. E2E uses unique emails per test (`uniqueEmail()` in
  `e2e/helpers.ts`).
- **Use accessible selectors.** E2E queries by role, label, and placeholder;
  avoid CSS classes and `data-testid` unless there is no accessible name.
- **Assert user-visible outcomes**, not implementation details: URL path, alert
  text, message bubble, saved state after reload.
- **Keep new backend files under 150 lines** and frontend files under 200. Test
  files are exempt from the size budget, but splitting by concern still helps.
- **New migrations must work from empty.** E2E rebuilds the schema from
  `db/migrations`; a migration that only works on top of old local state will
  fail CI.

## CI

`.github/workflows/ci.yml` runs four verification jobs.

1. `quality` — file-size budget, typecheck, server tests, client tests, builds.
2. `e2e` — Postgres and Mailpit services, Playwright Chromium, full E2E suite. The trace and
   report are uploaded on failure.
3. `python` — runs the FastAPI tests.
4. `docker` — builds and starts the Compose stack, then checks routing and restores a database snapshot.

E2E uses the same `E2E_DATABASE_URL` default as local runs and retries twice on
CI to absorb cold-start flakiness.

## Compose checks and image delivery

The Compose CI job builds the stack, checks gateway routes and the Socket.IO
WebSocket upgrade, signs in as a demo user, and updates that profile. It reruns
the seed, checks the 150-account total, and restores a snapshot containing the
edit. The Python job separately tests health and Swagger route configuration.

Set the GitHub Actions repository variable `HELO_PUBLISH_IMAGES=true` to publish
API, web, and Python images to GHCR from successful `main` builds. Images are
tagged by commit SHA after all checks pass. Deploy the stack with the root
Compose configuration and `bash scripts/deploy.sh`.
