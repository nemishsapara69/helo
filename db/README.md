# Helo database definition

This folder is the **single source of truth for the schema**. The API never creates
tables at runtime; `server/node-server/src/db/migrate.ts` applies these files in order.

The generated [database schema reference](../docs/DATABASE.md) is checked against
these migrations in CI. After adding or changing a migration, run
`npm run db:docs` and commit the generated document. Use `npm run db:docs:check`
to verify synchronization locally.

It is deliberately self-contained so it can be split into its own repository later:

```bash
git subtree split --prefix=db -b db-only
```

## Files

| File | Contents |
|---|---|
| `migrations/001_extensions_users.sql` | `citext` extension, enums, `users`, `updated_at` trigger |
| `migrations/002_auth.sql` | password reset tokens/requests, admin credential, audit log |
| `migrations/003_stories_reports.sql` | stories (soft delete) and moderation reports |
| `migrations/004_social.sql` | blocks (replaces `blocked_ids[]`), friends with pair uniqueness |
| `migrations/005_consent.sql` | consent logs, email suppressions, optional match history |
| `migrations/006_indexes.sql` | every index backs a real query in `server/node-server/src` |
| `seed/001_demo.sql` | idempotent dev seed (six stories, no users) — never applied in production |

## Applying

```bash
# via docker compose (the migrate service runs on every `up`, then exits)
docker compose run --rm migrate

# or locally, from the repo root
DATABASE_URL=postgres://helo:helo@localhost:5432/helo \
  npm --prefix server run migrate

# demo content for local development only
DATABASE_URL=postgres://helo:helo@localhost:5432/helo \
  npm --prefix server run seed
```

The runner takes `pg_advisory_lock(424242)`, records each file's SHA-256 in
`schema_migrations`, refuses to run on a checksum mismatch, and wraps every file
in a transaction. Seeds are deliberately separate: they are not checksummed and
are safe to re-run because every insert is idempotent.

## Entity relationships

```mermaid
erDiagram
    users ||--o{ stories : authors
    users ||--o{ password_reset_tokens : owns
    users ||--o{ blocks : blocks
    users ||--o{ blocks : is_blocked
    users ||--o{ friends : requests
    users ||--o{ friends : receives
    users ||--o{ consent_logs : consents
    reports }o--|| users : reported
    match_sessions ||--o{ match_messages : contains

    users {
        uuid id PK
        citext slug UK
        citext email UK
        text password_hash
        date dob
        gender_t gender
        text_array interests
        smallint trust_score
        boolean banned
        timestamptz deleted_at
    }
    stories {
        uuid id PK
        uuid author_id FK
        text title
        story_privacy_t privacy
        timestamptz deleted_at
    }
    reports {
        uuid id PK
        text reporter_id
        text reported_user_id
        report_status_t status
        timestamptz resolved_at
    }
    blocks {
        uuid blocker_id PK
        uuid blocked_id PK
    }
    friends {
        uuid id PK
        uuid requester_id FK
        uuid addressee_id FK
        friend_status_t status
    }
    password_reset_tokens {
        text token_hash PK
        uuid user_id FK
        timestamptz expires_at
        timestamptz used_at
    }
    consent_logs {
        uuid id PK
        uuid user_id FK
        jsonb preferences
        inet ip
    }
```

## Rules

1. **Only `server/node-server/src/**/*.repo.ts` may contain SQL.** Routes, services, and
   realtime handlers never build queries.
2. Migrations are append-only. Never edit an applied file — add `008_*.sql`.
3. `users.deleted_at` is a soft delete; the GDPR export/delete endpoints set it
   and an anonymisation job clears PII after the retention window.
4. Secrets are never stored in plaintext: `password_hash` (scrypt), and
   `password_reset_tokens.token_hash` (SHA-256 of the emailed token).
5. Optional chat history is off unless `CHAT_PERSISTENCE=true`; the two tables
   exist so enabling it later needs no migration.

## Demo data and backups

Compose applies the SQL files in `db/seed/` automatically when no active
snapshot exists. The fixtures include 150 synthetic user profiles,
public stories, and sample friendships. The SQL seed can be rerun without
overwriting edited profiles.

The backup service writes PostgreSQL custom-format dumps to `db/backups/`.
Use `scripts/db-save.sh` for the coordinated PostgreSQL, MongoDB and Qdrant
snapshot in `db-state/active/`.
See the [database runbook](../docs/RUNBOOK.md#database-operations) for scheduling,
manual snapshots, restore drills, and moving a snapshot to a colleague.
