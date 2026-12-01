#!/usr/bin/env bash
set -euo pipefail
if [[ -z "${HELO_BASE_URL:-}" ]]; then
  gateway_port="$(docker compose port gateway 80 | tail -n 1 | sed 's/.*://')"
  base="http://localhost:${gateway_port:-8080}"
else
  base="$HELO_BASE_URL"
fi
curl --fail --silent "$base/health/ready" >/dev/null
curl --fail --silent "$base/api/python/health" >/dev/null
echo 'Helo E2E smoke checks passed.'
