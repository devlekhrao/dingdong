#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${1:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$BACKUP_DIR/dingdong_${STAMP}.sql.gz"

docker exec dingdong-postgres pg_dump -U dingdong dingdong | gzip > "$OUT_FILE"
echo "Backup written to $OUT_FILE"
