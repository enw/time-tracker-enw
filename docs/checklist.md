# Delivery Checklist

## Phase 1 – UX & Investor Demo
- [x] Map solo freelancer journeys (onboarding, daily loop, weekly reflection, maintenance)
- [x] Define design tokens & layout grid (`docs/design-tokens.md`)
- [x] Scaffold Next.js prototype (pages: dashboard, Quicktrack, automatic tracking, pricing, calendar, settings)
- [x] Connect prototype to mock JSON data (`apps/prototype/data`)
- [x] Prepare investor narrative (`docs/investor-narrative.md`)

## Phase 2 – Core Platform
- [x] Define D1 schema & ERD (`docs/d1-schema.md`)
- [x] Scaffold Worker + Hono router, auth middleware, Durable Object skeleton (`apps/worker`)
- [x] Implement timer APIs, projects/time entries CRUD, analytics summary
- [x] Harden authentication (PBKDF2 password hashing, register/login/logout, session KV)
- [x] Seed D1 migrations (initial schema in `apps/worker/migrations/0001_init.sql`)

## Phase 3 – Integrations & Tracking
- [x] Document calendar OAuth + queue blueprint (`docs/calendar-integration.md`)
- [x] Document Quicktrack desktop contract (`docs/quicktrack-desktop.md`)
- [x] Draft queue consumer plan & observability (`docs/observability-testing.md`)
- [x] Implement calendar authorize & callback routes in Worker (stubbed token exchange, enqueue sync job)
- [x] Implement calendar sync queue handler logging & cursor updates (stubbed persistence)
- [x] Implement device registration + activity ingestion endpoint + queue processor (pending persistence refinement)

## Phase 4 – Observability & Ops
- [x] Define logging, Analytics Engine, feature flagging strategy
- [x] Hook Worker endpoints to Analytics Engine dataset writes (timer stop, manual entries, activity ingest, auth)
- [x] Add feature flag KV namespace + helper (rollout support for auto-context)
- [ ] Add automated tests (Miniflare/Vitest) and CI workflow

## Phase 5 – Expansion
- [x] Map SPA data flows & roadmap (`docs/spa-data-roadmap.md`)
- [ ] Implement budgets/billing prototype data models
- [ ] Integrate Vectorize / Workers AI for summaries (future)

## Monorepo Infrastructure
- [x] Convert to Turborepo with pnpm workspaces
- [x] Update `.gitignore`, root scripts, README
- [x] Add Next.js web client (`apps/web`) wired to Worker APIs
- [ ] Add CI pipeline (GitHub Actions) running lint/typecheck/tests
- [ ] Document contribution guidelines / CODEOWNERS (optional)

