# Observability, Feature Flags & Testing Strategy

## Logging & Telemetry

- **Structured Logs**: Every Worker route logs JSON with `event`, `userId`, `workspaceId`, `requestId`. Use `console.log(JSON.stringify(...))`.
- **Observability Config**: `wrangler.jsonc` sets `observability.enabled = true` and `head_sampling_rate = 1`. Adjust in production based on traffic.
- **Workers Analytics Engine**
  - Dataset: `TIME_TRACKER_EVENTS`.
  - Write events for timer start/stop, suggestion approvals, and calendar sync batches.
  - Schema:
    - `indexes`: `[workspaceId, userId]`
    - `blobs`: `[eventName, provider]`
    - `doubles`: `[durationSeconds]`
- **Alerting**: Use Logpush to Cloudflare R2 or external SIEM. Alerts on high error rate (>5% 5-min avg).

## Feature Flags

- Stored in Workers KV (`FEATURE_FLAGS` namespace – configured in Wrangler).
- Keys:
  - `feature:auto-context` → JSON `{ "enabled": true, "rollout": 0.3 }`
  - `feature:budget-preview`
- Worker helper (implemented in `apps/worker/src/index.ts`):
  ```ts
  if (!(await isFeatureEnabled(env, 'auto-context', userId))) {
    return c.json({ error: 'feature_disabled' }, 403);
  }
  ```
- Flags cached in memory (Durable Object) for 5 minutes to reduce KV reads.

## Testing Plan

- **Unit Tests (Miniflare + Vitest)**
  - Mock D1 and KV using Miniflare test environment.
  - Test auth middleware, project CRUD validations, analytics aggregator.
- **Integration Tests**
  - Use `wrangler dev --test` once frameworks support.
  - Scenario: start timer → stop timer → assert DB row inserted.
  - Scenario: create project → list projects.
- **Queue Consumers**
  - Use Miniflare queues to simulate calendar and activity batches.
  - Assert deduplication logic with repeated events.
- **Contract Tests**
  - Type-safe API request builders (e.g., `zod` schemas).
  - Ensure Next.js prototype consumes same shapes by sharing `@time-tracker/api-types`.

## Deployment Gates

- Pre-push script runs lint (`biome` or `eslint`), tests, type-check.
- Preview environment uses separate D1 and KV bindings, toggled via Wrangler `--env preview`.
- Observability dashboards: create Grafana/Looker Studio board using Analytics Engine SQL to visualize hourly usage.

---

Adopt this plan before moving to production implementation to maintain insight, safety, and rollout control.


