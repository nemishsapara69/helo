#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  cp .env.example .env
  echo 'Created .env from .env.example.'
fi

if grep -q '^JWT_SECRET=$' .env; then
  secret=$(openssl rand -hex 48)
  sed -i.bak "s/^JWT_SECRET=$/JWT_SECRET=${secret}/" .env
  rm -f .env.bak
  echo 'Generated a random JWT_SECRET in .env.'
fi

echo 'Ready. Run: docker compose up -d --build'
