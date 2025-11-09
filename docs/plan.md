# Project Plan – Early-Style Worker

## Phase 1 – UX & Investor Demo
- Map user journeys for the solo freelancer persona (onboarding, daily tracking, week review, pricing upgrade).
- Define design tokens (colors, typography, spacing) and responsive layout grid to reuse in code.
- Scaffold a Next.js prototype using those tokens, building static pages for dashboard, Quicktrack, automatic tracking, and pricing.
- Connect prototype views to mock JSON data to drive charts, timers, and calendar overlays.
- Prepare investor narrative: personal productivity hook, metrics mock data, roadmap visuals highlighting budgets as v2.

## Phase 2 – Core Platform
- Define D1 schema for users, workspaces, projects, folders, time_entries, calendar_events, app_activity, integrations.
- Scaffold Worker (Hono) with auth (JWT), session KV, security middleware, rate limiting.
- Implement Timer Durable Object for active timers, WebSocket updates, sync APIs.
- Build REST endpoints: projects CRUD, time entries CRUD, timeline feed, analytics summaries.

## Phase 3 – Integrations & Tracking
- Calendar connector flow (Google/Microsoft): OAuth exchange, token storage, queue-based sync.
- Desktop/Quicktrack API contract: device registration, hotkey toggle, timer updates.
- Automatic app tracking ingestion: desktop agent payload schema, queue consumer storing context data.

## Phase 4 – Observability & Ops
- Configure Workers Analytics Engine for usage metrics; structured logging + traces.
- Implement feature flags via KV for staged rollout.
- Add automated tests (Miniflare) covering auth, timer control, calendar sync mocks.

## Phase 5 – Expansion
- Serve SPA frontend (static assets) with API integration.
- Outline roadmap for budgets/alerts, team billing, AI summaries using Vectorize + Workers AI.

