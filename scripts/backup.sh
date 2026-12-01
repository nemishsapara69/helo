#!/usr/bin/env bash
# Write an immediate snapshot using the same configuration as scheduled backups.
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose run --rm backup --once
