# Revue

A production-ready MVP monorepo for a vertical, Instagram-like video scroller with folders/collections.

## Monorepo Structure

```
/apps
  /backend    # FastAPI, SQLAlchemy, Alembic
  /frontend   # Expo React Native + Web (react-native-web)
/packages     # shared types (future)
```

## Prerequisites
- Node.js 18+
- Python 3.11+
- Docker

## Quick Start

1) Start MinIO (S3-compatible storage):

```bash
docker compose up -d
```

Open the MinIO Console at `http://localhost:9001` (user `minioadmin`, password `minioadmin`). Create a bucket named `videos`. For dev convenience, make it public (anonymous read) so `public_url` works directly. In production, prefer private + signed GET.

2) Backend: FastAPI

```bash
cd apps/backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
alembic upgrade head
uvicorn app.main:app --reload
```

The API runs at `http://localhost:8000` with docs at `http://localhost:8000/docs` and OpenAPI at `http://localhost:8000/openapi.json`.

3) Frontend: Expo (Web)

```bash
cd apps/frontend
npm i
npx expo start --web
```

Expo will open on `http://localhost:19006` by default.

## Environment

Backend `.env` (see `apps/backend/.env.example`):

```
DATABASE_URL=sqlite:///./app.db
JWT_SECRET=dev-secret-change
JWT_ALG=HS256
JWT_EXPIRE_MINUTES=60
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
S3_REGION=us-east-1
S3_BUCKET=videos
S3_PUBLIC_BASE=http://localhost:9000/videos
CORS_ORIGINS=http://localhost:8081,http://localhost:19006,http://localhost:3000
```

Frontend `.env` (optional):

```
EXPO_PUBLIC_API_BASE=http://localhost:8000
```

## Makefile

Common tasks from repo root:

```bash
make dev-backend
make dev-frontend
make migrate
make seed
```

## HTTP Examples

See `apps/backend/examples.http` for signup, login, presign-upload, confirm, list videos, and folders CRUD.

## Acceptance Criteria
- Sign up, log in, create a folder
- Upload a video via presigned URL (direct to S3), confirm it
- See it in the feed; filter by folder or All
- Feed loops/continues with vertical paging and auto-play
- Clean, typed, documented code

## Notes
- This is an MVP; tighten security and validations for production (e.g., MIME types, size limits, signed GET for private buckets, rate limiting).
