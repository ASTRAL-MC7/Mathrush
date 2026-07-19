# MathRush Server

Backend foundation for MathRush — Node.js, Express, TypeScript, Prisma, deployed on Render.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env` and fill in real values
3. `npm run prisma:generate`
4. `npm run prisma:migrate:deploy` (or `migrate:dev` locally against a dev DB)
5. `npm run dev`

## Scripts

- `npm run dev` — start with hot reload (tsx watch)
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run the compiled build (production)
- `npm run typecheck` — type-check without emitting
- `npm run lint` — run ESLint

## Endpoints (this phase)

- `GET /` — service identity
- `GET /health` — liveness/readiness, checks DB connectivity, returns 503 if unreachable
- `GET /api/v1/status` — environment, uptime, DB status

## Render Deployment

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Health check path:** `/health`
- Required env vars: `DATABASE_URL`, `DIRECT_URL`, `BOT_TOKEN`, `CORS_ORIGIN`, `NODE_ENV=production`, `PORT` (Render sets this automatically — do not hardcode it)