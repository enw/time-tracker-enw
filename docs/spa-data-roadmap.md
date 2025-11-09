# SPA Data Flows & Roadmap

## Current Prototype Data Flow

1. **Static JSON fixtures** (`/data/*.json`) load in Next.js server components.
2. Components consume typed helpers from `lib/data-loader.ts` (future) that map to the API contracts in `src/index.ts`.
3. Navigation order ensures cached data reuse (App Router caches server component results by default).
4. Mock mutations (accept suggestion, start timer) simply update local component state; when backend is ready, these will call the Worker endpoints.

### Page-specific Data Needs

- `/` Dashboard → `dashboard.json`, `time-entries.json` (slice), `calendar-events.json`.
- `/quicktrack` → `time-entries.json` (recent), `mock keyboard shortcut config`.
- `/automatic-tracking` → `auto-suggestions.json`.
- `/calendar` → `calendar-events.json` + derived timeline.
- `/pricing` → `pricing-plans.json`.
- `/settings` → combination of device + integration mock data.

## Migration to Live API

| Prototype Source | Future API | Notes |
| --- | --- | --- |
| `dashboard.json` | `GET /api/analytics/summary` | Map totals, streak, breakdown. |
| `time-entries.json` | `GET /api/time-entries?from&to` | Convert ISO strings ↔ unix seconds. |
| `auto-suggestions.json` | `GET /api/auto-context` (future) | Backed by `auto_context_events` table. |
| `calendar-events.json` | `GET /api/calendar/events` | Filter by week, merge with entries. |
| `pricing-plans.json` | Static CMS/`vars` | Manage via feature flags for experiments. |

- Use `SWR` or `React Query` once we need client-side revalidation (timer updates).
- Authentication: Next.js will store session token in cookie; fetch wrappers attach `Authorization`.

## Event Flow to UI

```
Desktop Quicktrack -> Worker TimerHub -> D1 (time_entries) -> Web dashboard refetch
Activity Queue -> auto_context_events -> Suggestion list -> User accepts -> time_entries
Calendar Queue -> calendar_events -> Dashboard agenda + fill-gap prompts
```

## Roadmap: Budgets & Billing (V2+)

### Budgets
- New tables: `budgets`, `budget_periods`, `budget_entries`.
- Worker endpoints:
  - `POST /api/budgets` (set target hours per project/month).
  - `GET /api/budgets/overview` (aggregate actuals vs targets using existing analytics query).
- Dashboard:
  - Add budget progress bars to hero section.
  - Weekly email includes “% of budget used”.

### Billing
- Pricing page evolves to include metered usage (tracked hours) for premium tiers.
- Integrate with Stripe Billing portal via Workers to create checkout sessions.
- Worker queue to reconcile tracked hours with billing cycles (monthly).

### AI Summaries (Future)
- Vectorize store for recent time entries per user.
- Workers AI or OpenAI API to generate weekly summary, highlight anomalies.
- Deliver via email + in-app banner.

---

This plan keeps the investor-focused SPA aligned with backend contracts while charting the path to monetization features in later phases.


