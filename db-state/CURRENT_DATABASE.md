# Current database

This is the operational snapshot and restore guide for the database state. The
generated PostgreSQL schema and migration ledger live in
[`docs/DATABASE.md`](../docs/DATABASE.md) and are checked against
`db/migrations/` in CI. PostgreSQL 17 owns users, auth, social and moderation.
MongoDB owns durable chat sessions/messages when `CHAT_PERSISTENCE=true`. Redis
is volatile. Qdrant is owned by the Python service for profile vectors.

## Ownership and data flow

| Component | Current access |
| --- | --- |
| node-server | Owns PostgreSQL migrations and the MongoDB chat repository. Socket.IO delivers live chat. |
| python-server | Owns Qdrant collection setup and readiness checks. |
| Redis | Socket.IO adapter; volatile, no durable records. |
| PostgreSQL | Users, auth, moderation, social, optional chat and migration ledger. |

Chat persistence defaults to false. When enabled, session and message writes go to MongoDB asynchronously. WebRTC media and Socket.IO traffic do not depend on a database history read.

## Seed, persistence and restore

`db/seed/001_demo.sql` inserts six stories and `002_demo_users.sql` inserts 150 synthetic users and 50 friendships. `db-state/seed/` documents this immutable base. On first Compose boot, an active snapshot in `db-state/active/` has priority; otherwise the SQL seed runs transactionally. Demo logins use `demo001@example.test` through `demo150@example.test` and password `HeloDemo!2026`.

Postgres, MongoDB and Qdrant use separate Docker volumes. `./scripts/db-save.sh` exports all three stores to `db-state/active/` and a timestamped `db-state/backups/` archive. `./scripts/db-reset.sh` removes volumes and boots from the immutable seed. Active snapshots are intentionally not ignored by Git; review privacy before committing them.

## Schema overview

For the complete PostgreSQL columns, defaults, keys, checks, foreign keys,
triggers, indexes, and migration checksums, use the generated
[`docs/DATABASE.md`](../docs/DATABASE.md). PostgreSQL also creates unique
indexes for primary and unique constraints. Reports' user/session identifiers
and match message sender IDs are text without foreign keys. MongoDB collections
are `match_sessions` and `match_messages`; Qdrant uses `helo_profiles`.

### Migration ledger

```sql
CREATE TABLE schema_migrations (
  version text PRIMARY KEY,
  checksum text NOT NULL,
  applied_at timestamptz NOT NULL DEFAULT now()
);
```

### Application schema

MongoDB collections are `match_sessions` and `match_messages`; Qdrant uses the
`helo_profiles` collection by default.

```sql
-- Helo database definition — 001: extensions, enums, users
-- Requires PostgreSQL 15+ (gen_random_uuid is built in).

CREATE EXTENSION IF NOT EXISTS citext;

CREATE TYPE gender_t AS ENUM ('male', 'female', 'non-binary');
CREATE TYPE story_privacy_t AS ENUM ('public', 'community');
CREATE TYPE report_status_t AS ENUM ('open', 'resolved', 'dismissed');
CREATE TYPE friend_status_t AS ENUM ('pending', 'accepted', 'declined', 'blocked');

CREATE TABLE users (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug              citext UNIQUE NOT NULL,
  email             citext UNIQUE NOT NULL,
  display_name      text NOT NULL,
  password_hash     text NOT NULL,
  dob               date NOT NULL,
  gender            gender_t NOT NULL DEFAULT 'non-binary',
  country           text NOT NULL DEFAULT 'United States',
  bio               text NOT NULL DEFAULT '',
  avatar            text NOT NULL DEFAULT '',
  interests         text[] NOT NULL DEFAULT '{}',
  language          text NOT NULL DEFAULT 'en',
  auto_translate    boolean NOT NULL DEFAULT true,
  default_mode      text NOT NULL DEFAULT 'just_chat',
  notif_email       boolean NOT NULL DEFAULT true,
  notif_push        boolean NOT NULL DEFAULT false,
  marketing_consent boolean NOT NULL DEFAULT false,
  trust_score       smallint NOT NULL DEFAULT 95 CHECK (trust_score BETWEEN 0 AND 100),
  banned            boolean NOT NULL DEFAULT false,
  banned_reason     text,
  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),
  deleted_at        timestamptz
);

-- Keep updated_at honest without application coupling.
CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_touch_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();


-- Helo database definition — 002: auth, password resets, admin access, audit

CREATE TABLE password_reset_tokens (
  token_hash  text PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at  timestamptz NOT NULL,
  used_at     timestamptz,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE password_reset_requests (
  id           bigserial PRIMARY KEY,
  email        citext NOT NULL,
  requested_at timestamptz NOT NULL DEFAULT now(),
  ip           inet
);

-- Single-row table: mirrors the original "one admin passcode" model.
CREATE TABLE admin_credentials (
  id            smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  passcode_hash text NOT NULL,
  claimed_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE audit_log (
  id         bigserial PRIMARY KEY,
  actor      text NOT NULL,
  action     text NOT NULL,
  target     text,
  metadata   jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);


-- Helo database definition — 003: stories and moderation reports

CREATE TABLE stories (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  author_name   text NOT NULL,
  author_handle text NOT NULL,
  category      text NOT NULL DEFAULT 'Friendship',
  title         text NOT NULL,
  caption       text NOT NULL,
  media_url     text NOT NULL,
  privacy       story_privacy_t NOT NULL DEFAULT 'public',
  location      text NOT NULL DEFAULT 'Global',
  created_at    timestamptz NOT NULL DEFAULT now(),
  deleted_at    timestamptz
);

CREATE TABLE reports (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id       text,
  reporter_id      text,
  reported_user_id text,
  reported_name    text NOT NULL DEFAULT 'Anonymous Partner',
  reason           text NOT NULL,
  details          text NOT NULL DEFAULT '',
  status           report_status_t NOT NULL DEFAULT 'open',
  created_at       timestamptz NOT NULL DEFAULT now(),
  resolved_at      timestamptz,
  resolved_by      text
);


-- Helo database definition — 004: blocks and friends
-- Blocks replace the old users.blocked_ids array so compatibility checks are an EXISTS join.

CREATE TABLE blocks (
  blocker_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (blocker_id, blocked_id),
  CHECK (blocker_id <> blocked_id)
);

CREATE TABLE friends (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  addressee_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status       friend_status_t NOT NULL DEFAULT 'pending',
  created_at   timestamptz NOT NULL DEFAULT now(),
  responded_at timestamptz,
  CHECK (requester_id <> addressee_id)
);

-- One friendship per pair regardless of direction.
CREATE UNIQUE INDEX friends_pair_unique
  ON friends (LEAST(requester_id, addressee_id), GREATEST(requester_id, addressee_id));


-- Helo database definition — 005: consent, email suppression, match history (optional)

CREATE TABLE consent_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid REFERENCES users(id) ON DELETE SET NULL,
  preferences jsonb NOT NULL,
  ip          inet,
  user_agent  text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE email_suppressions (
  email      citext PRIMARY KEY,
  reason     text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Match history is opt-in: the app never writes here unless CHAT_PERSISTENCE=true.
CREATE TABLE match_sessions (
  id         text PRIMARY KEY,
  mode       text NOT NULL,
  call_mode  text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  ended_at   timestamptz,
  end_reason text
);

CREATE TABLE match_messages (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id text NOT NULL REFERENCES match_sessions(id) ON DELETE CASCADE,
  sender_id  text NOT NULL,
  body       text NOT NULL,
  translated_body text,
  created_at timestamptz NOT NULL DEFAULT now()
);


-- Helo database definition — 006: indexes
-- Every index below backs a query that exists in server/src/features/**.

-- users
CREATE INDEX users_created_at_idx ON users (created_at DESC);
CREATE INDEX users_active_idx ON users (id) WHERE deleted_at IS NULL AND banned = false;
CREATE INDEX users_interests_gin ON users USING gin (interests);

-- stories
CREATE INDEX stories_feed_idx ON stories (created_at DESC) WHERE deleted_at IS NULL;
CREATE INDEX stories_privacy_idx ON stories (privacy, created_at DESC) WHERE deleted_at IS NULL;

-- reports
CREATE INDEX reports_open_idx ON reports (created_at DESC) WHERE status = 'open';
CREATE INDEX reports_status_idx ON reports (status, created_at DESC);

-- auth
CREATE INDEX reset_tokens_user_idx ON password_reset_tokens (user_id);
CREATE INDEX reset_tokens_live_idx ON password_reset_tokens (expires_at) WHERE used_at IS NULL;
CREATE INDEX reset_requests_email_idx ON password_reset_requests (email, requested_at DESC);

-- social
CREATE INDEX friends_addressee_idx ON friends (addressee_id, status);
CREATE INDEX friends_requester_idx ON friends (requester_id, status);
CREATE INDEX blocks_blocked_idx ON blocks (blocked_id);

-- consent
CREATE INDEX consent_user_idx ON consent_logs (user_id, created_at DESC);
CREATE INDEX match_messages_session_idx ON match_messages (session_id, created_at);

```

## Multi-database snapshot contract

The requested target architecture retains PostgreSQL for users, authentication,
social records and moderation, adds MongoDB for persistent chat sessions and
messages, and adds Qdrant for Python vector-search features. This section
describes the implemented ownership and restore contract.

MongoDB writes are intentionally asynchronous to preserve realtime delivery;
failures are logged. Existing PostgreSQL match history remains available for
legacy data and is included in PostgreSQL exports.

A coordinated backup must capture all three stores and record their versions,
timings and success state. Independent store snapshots do not share a single
transaction, so a consistent recovery point requires a write pause or an
explicit reconciliation strategy. Restore should target fresh stores, validate
each restore and only then switch application traffic. Existing PostgreSQL
backup archives must remain usable.

## Local inspection and operations logs

PostgreSQL is published to the host on `POSTGRES_HOST_PORT` (default `55432`)
for DBeaver inspection. See `docs/DATABASE_DBEAVER.md` for connection values.

The Node service exposes password-protected JSON operations logs at
`/api/ops/logs` and an SSE stream at `/api/ops/logs/stream`. Keys are configured
with comma-separated `LOGS_ACCESS_KEY` values in `.env`; the web viewer is
`/logs`. The in-memory stream is bounded and is not a replacement for durable
log aggregation.
