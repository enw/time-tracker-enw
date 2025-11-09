# Mock Data Specification (Phase 1 Prototype)

The Next.js prototype will rely on static JSON fixtures to simulate a solo freelancer’s workspace. This document outlines the shape and sample values for each dataset.

## File Structure (proposed)

```
/data
  dashboard.json
  time-entries.json
  auto-suggestions.json
  calendar-events.json
  pricing-plans.json
```

## `dashboard.json`

| Field | Type | Example | Description |
| --- | --- | --- | --- |
| `dateRange` | string | `"Apr 14 – Apr 20"` | Display period |
| `trackedHours` | number | `32.5` | Sum of accepted entries |
| `goalHours` | number | `36` | Goal defined in onboarding |
| `autoContextCaptured` | number | `6.5` | Hours suggested by automatic tracking |
| `streakDays` | number | `9` | Consecutive days meeting goal |
| `activeTimer` | object | `{ "project": "Client Design", "start": "2025-04-21T14:05:00Z" }` | Optional |
| `focusBreakdown` | array | `[{ "label": "Client work", "hours": 18.2 }, { "label": "Product", "hours": 8.5 }, …]` |

## `time-entries.json`

Each entry:

```jsonc
{
  "id": "te_01",
  "source": "manual", // "manual" | "calendar" | "auto"
  "label": "Client kickoff call",
  "start": "2025-04-21T09:00:00Z",
  "end": "2025-04-21T10:00:00Z",
  "project": "Client Alpha",
  "notes": "Discussed roadmap",
  "color": "#3B68FF"
}
```

The list should include a mix of manual entries, calendar imports, and automatic suggestions that were accepted.

## `auto-suggestions.json`

```jsonc
{
  "id": "sg_101",
  "label": "Design iteration – Landing page",
  "confidence": 0.82,
  "durationMinutes": 75,
  "source": "app", // "app" | "calendar"
  "app": "Figma",
  "start": "2025-04-21T11:15:00Z",
  "projectSuggestion": "Client Alpha",
  "status": "pending" // "pending" | "applied" | "dismissed"
}
```

Include a few pending and a couple already applied to show state.

## `calendar-events.json`

```jsonc
{
  "id": "cal_201",
  "title": "Client Alpha sync",
  "start": "2025-04-21T13:00:00Z",
  "end": "2025-04-21T13:45:00Z",
  "calendar": "Google – Personal",
  "matchedTimeEntryId": "te_05" // optional
}
```

Show one event that has not yet been matched to highlight the “fill gap” feature.

## `pricing-plans.json`

```jsonc
{
  "id": "personal",
  "name": "Personal",
  "priceMonthly": 9,
  "billingCycle": "Billed annually",
  "features": [
    "Quicktrack shortcut",
    "Automatic context suggestions",
    "Daily focus goals"
  ],
  "cta": "Start free trial"
}
```

Add `personalPro` with additional features (CSV export, calendar automation priority, future budget insights) and `enterprise` with “Talk to us.”

---

When seeding the prototype, import these JSON files via dynamic `import()` or `fs` during build to feed components. This keeps messaging consistent with the investor pitch.


