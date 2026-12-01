#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose down -v --remove-orphans
DB_BOOTSTRAP=seed docker compose up -d --build
echo 'Database volumes reset. The immutable PostgreSQL seed will be applied on first boot.'
