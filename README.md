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
     - Configure Wrangler bindings in `apps/worker/wrangler.jsonc`.
     - Create `.env` (not committed) with `JWT_SECRET`.
     - `pnpm --filter @time-tracker/worker dev`
   - **Prototype (`apps/prototype`)**
     - Uses static JSON fixtures located in `apps/prototype/data`.
     - `pnpm --filter @time-tracker/prototype dev`

4. **Deploy worker**
   ```bash
   pnpm --filter @time-tracker/worker deploy
   ```

4. **Deploy**
   ```bash
   pnpm deploy
   ```

## API Highlights

- `POST /auth/login` – issues JWT + session KV entry (replace password validation with Argon2id).
- `GET /api/projects` / `POST /api/projects` – project CRUD.
- `GET /api/time-entries` / `POST /api/time-entries` – manual entry management.
- `POST /api/timer/start|stop` – talk to `TimerHub` Durable Object; stop persists entry.
- `GET /api/analytics/summary` – aggregated hours per project.

Durable Object `TimerHub` manages active timer state and writes entries into D1 when stopped.

## Repository Layout

```
apps/
  worker/        # Cloudflare Workers backend
  prototype/     # Next.js investor demo
docs/            # Product & architecture docs
turbo.json       # Turborepo pipeline config
pnpm-workspace.yaml
```

## Next Steps (Phase 3+)

- Implement calendar OAuth + Queues (`docs/calendar-integration.md`).
- Build Quicktrack device auth endpoints (`docs/quicktrack-desktop.md`).
- Add observability hooks + feature flags (`docs/observability-testing.md`).

Refer to `docs/plan.md` for full roadmap.

