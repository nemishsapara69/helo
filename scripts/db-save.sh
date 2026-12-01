#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

stamp="$(date -u +%Y%m%dT%H%M%SZ)"
archive="db-state/backups/$stamp"
mkdir -p db-state/active/postgres db-state/active/mongo db-state/active/qdrant "$archive"

docker compose exec -T postgres pg_dump --format=custom --data-only \
  --username="${POSTGRES_USER:-helo}" --dbname="${POSTGRES_DB:-helo}" \
  > db-state/active/postgres/data.dump
docker compose exec -T mongo mongodump --archive --gzip --db "${MONGO_DB:-helo}" \
  > db-state/active/mongo/data.archive.gz
docker compose run --rm --no-deps --user root qdrant-restore sh -ec \
  'if ! curl --fail --silent "http://qdrant:6333/collections/${QDRANT_COLLECTION}" >/dev/null; then
     curl --fail --silent --show-error -X PUT "http://qdrant:6333/collections/${QDRANT_COLLECTION}" -H "content-type: application/json" --data "{\"vectors\":{\"size\":384,\"distance\":\"Cosine\"}}" >/dev/null
   fi
   curl --fail --silent --show-error -X POST "http://qdrant:6333/collections/${QDRANT_COLLECTION}/snapshots" > /state/active/qdrant/latest.json
   snapshot_name="$(sed -n "s/.*\"name\":\"\([^\"]*\)\".*/\1/p" /state/active/qdrant/latest.json)"
   if [ -n "$snapshot_name" ]; then
     curl --fail --silent --show-error "http://qdrant:6333/collections/${QDRANT_COLLECTION}/snapshots/$snapshot_name" -o /state/active/qdrant/profile.snapshot
   fi'

cp -a db-state/active/. "$archive/"
echo "Saved active database snapshot: $stamp"
