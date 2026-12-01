#!/usr/bin/env bash
# Restore a snapshot to a fresh database and remove that database on exit.
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ $# -ne 1 || ! -r "$1" ]]; then
  echo 'Usage: scripts/restore-drill.sh db/backups/helo-TIMESTAMP-SUFFIX.dump' >&2
  exit 1
fi

docker compose exec -T postgres sh -ec '
  drill_db="helo_drill_$(date +%s)_$$"
  createdb --username="$POSTGRES_USER" "$drill_db"
  trap "dropdb --username=\"\$POSTGRES_USER\" \"\$drill_db\"" EXIT
  pg_restore --username="$POSTGRES_USER" --dbname="$drill_db" --no-owner --no-privileges --exit-on-error
  psql --username="$POSTGRES_USER" --dbname="$drill_db" -v ON_ERROR_STOP=1 \
    -c "SELECT count(*) AS restored_users FROM users" \
    -c "SELECT count(*) AS applied_migrations FROM schema_migrations"
' < "$1"
