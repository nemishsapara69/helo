#!/bin/sh
set -eu

umask 077
backup_dir=${BACKUP_DIR:-/backups}

snapshot() {
  stamp=$(date -u +%Y%m%dT%H%M%SZ)
  temp=$(mktemp "$backup_dir/.helo-$stamp.XXXXXX")
  trap 'rm -f "$temp"' EXIT
  pg_dump --format=custom --no-owner --no-privileges --file="$temp"
  pg_restore --list "$temp" >/dev/null
  archive="$backup_dir/helo-$stamp-${temp##*.}.dump"
  mv "$temp" "$archive"
  trap - EXIT
  echo "Saved $archive"
}

if [ "${1:-}" = '--once' ]; then
  snapshot
  exit
fi

interval=${BACKUP_INTERVAL_SECONDS:-3600}
retention=${BACKUP_RETENTION_DAYS:-7}
case "$interval" in ''|*[!0-9]*|0*) echo 'Invalid backup interval' >&2; exit 1;; esac
case "$retention" in ''|*[!0-9]*|0*) echo 'Invalid backup retention' >&2; exit 1;; esac

while true; do
  snapshot
  find "$backup_dir" -maxdepth 1 -type f -name 'helo-*.dump' -mtime "+$((retention - 1))" -exec rm -f {} +
  sleep "$interval" &
  wait "$!"
done
