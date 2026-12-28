# DingDong — Real-Time Chat, Media & Calls (v1)

Monorepo for a mobile communication app (chats, voice/video calls, ephemeral/TTL media) built with:

- **Frontend (`frontend/`)**:
  - `frontend/web`: React + Vite WhatsApp Web–style client (`livekit-client`)
  - `frontend/mobile`: Flutter app (Riverpod, Drift/SQLite local cache, `livekit_client`)
- **Backend (`backend/`)**:
  - `backend/api`: TypeScript + Fastify + PostgreSQL + Redis + WebSockets + LiveKit JWT token minting + S3/MinIO presigned URLs
  - `backend/media-worker`: Background worker for thumbnails, blurhash, and transcoding
- **Infra (`infra/`)**: `docker-compose.yml` with PostgreSQL, Redis, MinIO/SeaweedFS, LiveKit, and `coturn`.

## Monorepo Layout

```text
dingdong/
├── frontend/
│   ├── web/                    # React + Vite WhatsApp Web-style client
│   └── mobile/                 # Flutter app (Auth, Chats, Thread, Call)
├── backend/
│   ├── api/                    # Fastify + TS + Postgres + Redis + WS + LiveKit
│   └── media-worker/           # Async media processing worker (Phase 3 ready)
├── infra/
│   ├── docker-compose.yml      # Postgres, Redis, SeaweedFS/MinIO, LiveKit, coturn
│   ├── livekit/livekit.yaml    # LiveKit server config
│   └── coturn/turnserver.conf  # TURN/STUN config
├── .env.example                # Shared environment template
└── README.md
```

## Quick Start (Phase 1 & 2)

### 1. Start Infrastructure

```bash
cp .env.example .env
docker compose -f infra/docker-compose.yml up -d
docker compose -f infra/docker-compose.yml ps
```

Verify services:
- **PostgreSQL**: `localhost:5432`
- **Redis**: `localhost:6379`
- **MinIO**: API `localhost:9000`, Console `localhost:9001` (`minioadmin` / `minioadmin`)
- **LiveKit**: `localhost:7880` (WebSocket/HTTP)
- **coturn**: `localhost:3478` (UDP/TCP)

### 2. Run the API (`services/api`)

```bash
cd services/api
cp .env.example .env   # or use root .env
npm install
npm run db:migrate     # applies SQL migrations in src/db/migrations
npm run dev            # starts Fastify on http://localhost:3000
```

Verify health:
```bash
curl -s http://localhost:3000/health
# {"status":"ok","postgres":"ok","redis":"ok"}
```

### 3. Run the Flutter App (`apps/mobile`)

```bash
cd apps/mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://localhost:3000 --dart-define=LIVEKIT_URL=ws://localhost:7880
```

> **Note on Android Emulator**: Use `http://10.0.2.2:3000` and `ws://10.0.2.2:7880`.

## API Endpoints (v1)

- `GET /health` — Liveness & Postgres/Redis readiness
- `POST /auth/register` — Register with email/phone + password
- `POST /auth/login` — Login, returns `accessToken` + `refreshToken`
- `POST /auth/refresh` — Rotate refresh token
- `POST /auth/devices` — Register push/device token
- `GET /conversations` — List user conversations (cursor-paginated)
- `POST /conversations` — Create 1:1 or group conversation
- `GET /conversations/:id/messages` — Cursor-paginated messages
- `POST /conversations/:id/messages` — Send text/media message (supports `ttlSeconds`, `viewOnce`)
- `POST /messages/:id/receipts` — Mark `delivered` or `read`
- `POST /media/presign` — Mint presigned S3/MinIO upload URL
- `POST /calls/token` — Mint short-lived LiveKit room JWT after verifying membership
- `GET /ws` — WebSocket gateway (typing, presence, new_message, receipt_updated)
