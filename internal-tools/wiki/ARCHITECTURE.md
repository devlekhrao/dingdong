# dingdong Internal Architecture Wiki

## Service Map & Ports

| Service | Folder | Port | Purpose |
| :--- | :--- | :--- | :--- |
| **Main Web App** | `frontend/web` | `5173` | Instagram-style Feed, Stories, Reels, Live, DMs, Calls |
| **Main API** | `backend/api` | `3000` | Auth, Postgres, Redis, WebSockets, LiveKit JWTs, S3 presign |
| **Media Worker** | `backend/media-worker` | — | FFmpeg thumbnail & transcoding worker |
| **Help Centre Web** | `help-center/frontend` | `5174` | Standalone Help Centre UI |
| **Help Centre API** | `help-center/backend` | `4000` | Standalone Help Centre article store (15-digit `docId`s) |
| **Infra** | `infra/docker-compose.yml` | `54321`, `6379`, `9000`, `7880`, `3478` | Postgres, Redis, SeaweedFS, LiveKit, coturn |

## Running All Servers Independently
- **Main API**: `cd backend/api && npm run dev`
- **Main Web**: `cd frontend/web && npm run dev`
- **Help Centre API**: `cd help-center/backend && npm install && npm run dev`
- **Help Centre Web**: `cd help-center/frontend && npm install && npm run dev`
