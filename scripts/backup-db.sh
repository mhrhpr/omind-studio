#!/bin/sh
set -eu
mkdir -p backups
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' | gzip > "backups/golnaghs-$STAMP.sql.gz"
find backups -type f -name 'golnaghs-*.sql.gz' -mtime +14 -delete
echo "Backup written: backups/golnaghs-$STAMP.sql.gz"
