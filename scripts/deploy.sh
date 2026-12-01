#!/usr/bin/env bash
# Build, migrate, and roll out Helo. Safe to re-run.
#
#   ./scripts/deploy.sh            # build + up + wait for health
#   ./scripts/deploy.sh --no-build # reuse existing images
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ ! -f .env ]]; then
  echo "error: .env is missing. Copy .env.example and fill it in." >&2
  exit 1
fi

if ! grep -qE '^JWT_SECRET=.{16,}' .env; then
  echo "error: JWT_SECRET must be set to at least 16 characters in .env" >&2
  exit 1
fi

BUILD_FLAG=--build
if [[ "${1:-}" == "--no-build" ]]; then
  BUILD_FLAG=""
fi

echo "==> building and starting services"
# shellcheck disable=SC2086
docker compose up -d ${BUILD_FLAG} --remove-orphans

echo "==> waiting for the API to report ready"
for attempt in $(seq 1 60); do
  if docker compose exec -T api curl -fsS http://127.0.0.1:3000/health/ready >/dev/null 2>&1; then
    echo "==> api ready after ${attempt}s"
    break
  fi
  if [[ "$attempt" == "60" ]]; then
    echo "error: api did not become ready in 60s" >&2
    docker compose logs --tail=80 api migrate
    exit 1
  fi
  sleep 1
done

echo "==> verifying the web tier"
WEB_PORT="$(grep -E '^WEB_PORT=' .env | cut -d= -f2 || true)"
WEB_PORT="${WEB_PORT:-8080}"
curl -fsS "http://127.0.0.1:${WEB_PORT}/health/live" >/dev/null
curl -fsS "http://127.0.0.1:${WEB_PORT}/" >/dev/null
echo "==> live at http://127.0.0.1:${WEB_PORT}"
