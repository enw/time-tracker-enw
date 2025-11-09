# Early Worker Platform

Monorepo for the Early-style time tracking platform. Includes a Cloudflare Workers backend and a Next.js investor prototype, sharing documentation and design assets.

## Getting Started

1. **Install dependencies**
   ```bash
   pnpm install
   ```
   > Requires pnpm (prototype app uses pnpm 10.x).

2. **Run locally**
   ```bash
   pnpm dev
   ```
   Turbo will run all `dev` scripts (`apps/worker`, `apps/prototype`).

3. **App-specific setup**
   - **Worker (`apps/worker`)**
     - Configure Wrangler bindings in `apps/worker/wrangler.jsonc`:
       - D1 database (`DB`)
       - KV namespaces (`SESSIONS`, `FEATURE_FLAGS`)
       - Queues (`calendar-sync`, `activity-events`)
       - Analytics Engine dataset (`ANALYTICS`)
     - Create `.env` (not committed) with `JWT_SECRET`.
     - Apply migrations:
       ```bash
       pnpm --filter @time-tracker/worker wrangler d1 migrations apply time-tracker-db
       ```
     - Run locally:
       ```bash
       pnpm --filter @time-tracker/worker dev
       ```
   - **Prototype (`apps/prototype`)**
     - Uses static JSON fixtures located in `apps/prototype/data`.
     - `pnpm --filter @time-tracker/prototype dev` (runs on port 4000)
  - **Web client (`apps/web`)**
    - Create `apps/web/.env.local` with `WORKER_API_BASE_URL=http://127.0.0.1:8787` (or deployed Worker URL)
    - `pnpm --filter @time-tracker/web dev` (default port 3000)

4. **Deploy worker**
   ```bash
   pnpm --filter @time-tracker/worker deploy
   ```

4. **Deploy**
   ```bash
   pnpm deploy
   ```

## API Highlights

- `POST /auth/register` / `POST /auth/login` / `POST /auth/logout` – PBKDF2 password hashing with per-user salt, session tokens stored in KV.
- `GET /api/projects`, `POST /api/projects`, `PUT /api/projects/:id` – project CRUD.
- `GET /api/time-entries`, `POST /api/time-entries`, `PATCH /api/time-entries/:id`, `DELETE /api/time-entries/:id` – manual time entry management.
- `POST /api/timer/start|stop` – communicates with the `TimerHub` Durable Object; stopping persists an entry automatically.
- `POST /api/devices` & `POST /api/activity` – desktop Quicktrack registration and automatic context ingestion (gated via feature flags in KV).
- `GET /api/analytics/summary` – aggregated totals per project for dashboards.
- Calendar OAuth endpoints (`/api/integrations/calendar/authorize`, `/oauth/calendar/callback`) enqueue sync jobs for future provider connectivity.

Durable Object `TimerHub` manages active timer state and writes entries into D1 when stopped. Queues (`calendar-sync`, `activity-events`) support integrations and automatic context processing. Analytics Engine receives datapoints for auth, timer, time entry, and activity events.

## Repository Layout

```
apps/
  worker/        # Cloudflare Workers backend
  prototype/     # Static investor demo (mock data)
  web/           # Production web client (auth + live API)
docs/            # Product & architecture docs
apps/worker/migrations/  # D1 schema migrations
turbo.json       # Turborepo pipeline config
pnpm-workspace.yaml
```

## Next Steps (Phase 3+)

- Implement calendar provider sync + persistence (`docs/calendar-integration.md`).
- Expand Quicktrack pipeline with desktop client + auto-context approvals (`docs/quicktrack-desktop.md`).
- Add observability hooks + feature flags (analytics wiring complete; next step is automated tests/CI) (`docs/observability-testing.md`).

Refer to `docs/plan.md` for full roadmap.

