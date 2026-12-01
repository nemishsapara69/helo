# Runbook

## Local development

Install dependencies using `npm --prefix server/node-server ci` and `npm --prefix client ci`.
Use a reachable PostgreSQL database and configure `DATABASE_URL` in the root `.env`.
Run migrations and start the local processes in separate terminals.

```bash
npm --prefix server/node-server run migrate
npm --prefix server/node-server run dev
npm --prefix client run dev
```

The Node.js API listens on port 3000 by default. Next.js listens on 8080 and proxies API and Socket.IO paths during local development. For single-port access to the website and both backends, use Compose.

## Deploy

Set `JWT_SECRET`, `POSTGRES_PASSWORD`, and the public `APP_URL` in the root environment file. Set `WEB_PORT` to change the local port and `WEB_BIND` to control the host binding. To start or roll out the stack, run `bash scripts/deploy.sh`. It builds the service images, runs migrations, and checks public readiness.

| Service | Purpose | Access |
|---|---|---|
| `gateway` | Caddy HTTP and WebSocket routing | `WEB_PORT`, defaults to loopback port 8080 |
| `web` | Next.js App Router | Via gateway |
| `api` | Express and Socket.IO | Via gateway |
| `python` | FastAPI and Swagger | Via gateway under `/api/python` |
| `migrate` | One-shot schema migration | Compose job |
| `seed` | One-shot fictional fixtures | `--profile demo` |
| `postgres` and `redis` | Application data and Socket.IO adapter | Internal |
| `backup` | Scheduled database snapshots | `db/backups/` |
| `coturn` | WebRTC relay | `--profile turn`, ports 3478 and 49160–49200 |
| `mailpit` | Development email sandbox | `--profile dev`, port 8025 |

## Health and monitoring

| Probe | Meaning | Suggested action |
|---|---|---|
| `/health/live` | Process is up | Restart the container if it fails 3× |
| `/health/ready` | Postgres reachable | Check `postgres` logs, disk, connections |
| `/health/deep` | Adds memory + realtime counters | Alert when `memory_mb` trends up |

Watch `online-count` and `stats.waiting_queue` via the admin overview for
matchmaking regressions.

## Scaling

- **Vertical first.** One `api` replica handles thousands of sockets.
- **Multiple replicas** require `REDIS_URL`. The adapter makes broadcasts and rooms
  cross-replica. The matchmaking queue is still per-process: two users on different
  replicas will not see each other. Options, in order: consistent-hash stickiness at
  the load balancer, or move the queue into Redis (don't do both).
- **Migrations** must only run once. `migrate` is a separate one-shot service; never
  run it from the `api` container in a multi-replica deployment.
- **Rate limits** are in-process. With more than one replica, move `rateLimit` to
  Redis before relying on it for abuse protection.

## Database operations

`db/seed/` contains the reproducible demo baseline. The named `pgdata` volume holds current database state, including profile edits and new accounts. `docker compose down` keeps the volume. `docker compose down -v` deletes it.

```bash
docker compose --profile demo run --rm seed
bash scripts/backup.sh
bash scripts/restore-drill.sh db/backups/helo-TIMESTAMP-SUFFIX.dump
```

The backup service runs one snapshot at startup and repeats every `BACKUP_INTERVAL_SECONDS` seconds. The default is 3600. It verifies that PostgreSQL can read each archive before publishing it and prunes archives using `BACKUP_RETENTION_DAYS`. The default is seven days. On Linux, set `BACKUP_UID` and `BACKUP_GID` to the checkout owner's numeric IDs when they differ from 1000. The restore drill restores into a temporary database and checks the schema and row counts.

To move a snapshot with edits to another developer, send the selected archive through an approved private channel. Start PostgreSQL on the target machine, create a fresh named database, and restore there. This example assumes the default PostgreSQL user and a snapshot named `team-demo.dump` outside version control.

```bash
docker compose up -d --wait postgres
docker compose exec -T postgres createdb -U helo helo_import
docker compose exec -T postgres pg_restore -U helo --exit-on-error --single-transaction --no-owner --no-privileges -d helo_import < team-demo.dump
```

Set `POSTGRES_DB=helo_import` in the target root `.env`, then run `docker compose up -d --build`. The original database remains available for rollback by switching `POSTGRES_DB` back. Apply migrations through the one-shot job and keep existing migration files append-only.

## Rolling back

Redeploy the previous application revision with `bash scripts/deploy.sh`. Use a compensating migration for a schema rollback, or restore a verified snapshot into a fresh database and point Compose at it.

## Common incidents

| Symptom | Likely cause | Fix |
|---|---|---|
| `api` keeps restarting | `JWT_SECRET` missing/short, or `migrate` failed | `docker compose logs migrate api` |
| 503 from `/health/ready` | Postgres down or pool exhausted | check `pg_stat_activity`, raise pool size |
| Users matched but no audio/video | TURN unreachable, UDP blocked | verify 3478 + 49160-49200, check coturn logs |
| Everyone sees "searching" forever | Filters too narrow or single user population | check `stats.waiting_queue`; expected in low traffic |
| Password reset email never arrives | SMTP unset | reset link is in `api` logs (`password reset link generated`) |
| Admin console says unconfigured | No claim yet and no env passcode | visit `/admin` and claim, or set `ADMIN_PASSCODE` |
| Redis adapter errors at boot | Wrong `REDIS_URL` | API continues single-replica; fix the URL and restart |

## Secret rotation

1. `JWT_SECRET`: generate a new value, deploy. Every existing session is invalidated
   (expected). Refresh tokens die too, so users log in again.
2. `ADMIN_PASSCODE`: set a new value and deploy; no database change needed.
3. `TURN_CREDENTIAL`: update `.env` and restart both `coturn` and `api` so new
   `/api/turn-credentials` responses carry the new password.
4. `GEMINI_API_KEY`: rotate in the provider console, update `.env`, restart `api`.

## Logs

Structured JSON on stdout. Useful filters:

```bash
docker compose logs -f api | jq 'select(.level=="error")'
docker compose logs -f api | jq 'select(.method and .status>=500)'
```

## Checklist before going to production

- [ ] `JWT_SECRET` set to 48+ random bytes
- [ ] `POSTGRES_PASSWORD` changed from the default
- [ ] `NODE_ENV=production` (enables HSTS and disables verbose errors)
- [ ] TLS terminated in front of `gateway` (load balancer or CDN)
- [ ] `CORS_ORIGIN` set to the real origin
- [ ] TURN credentials set and the relay port range open
- [ ] Backups scheduled and one restore drill completed
- [ ] `LOG_LEVEL=info`, alerts on `/health/ready` and error-rate
