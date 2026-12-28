#!/usr/bin/env bash
set -euo pipefail

echo "[deploy] Starting infra + Caddy TLS..."
docker compose -f infra/docker-compose.yml -f infra/docker-compose.prod.yml up -d

echo "[deploy] Running database migrations..."
cd backend/api && npm ci && npm run db:migrate && cd ../..

echo "[deploy] Done. Verify with: docker compose -f infra/docker-compose.yml ps"
