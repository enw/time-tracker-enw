# Next.js Prototype Plan (Phase 1)

Goal: deliver a static-but-polished demo aligned with the solo freelancer journeys. All data is sourced from local JSON fixtures (see `docs/mock-data.md`). No backend integration yet.

## Tech Stack
- Next.js 14 (App Router) with `app/` directory.
- Styling via CSS Modules or Tailwind (choose in build mode); tokens mapped from `docs/design-tokens.md`.
- Icon set: `lucide-react`.
- Charts: lightweight library such as `@visx/xychart` or custom SVG (static).

## Directory Layout

```
/app
  layout.tsx
  page.tsx                # Dashboard
  quicktrack/page.tsx
  automatic-tracking/page.tsx
  calendar/page.tsx
  pricing/page.tsx
  settings/page.tsx
/components
  HeroMetric.tsx
  TimerCard.tsx
  SuggestionList.tsx
  TimelineRow.tsx
  PlanComparison.tsx
  ShortcutKey.tsx
/lib
  theme.ts
  data-loader.ts          # Utility to load JSON fixtures
/data
  (JSON files per spec)
```

## Route Highlights

- **Dashboard (`/`)**
  - Hero metric row (tracked vs goal, streak).
  - Focus breakdown chart.
  - Active timer card (if any).
  - Upcoming calendar events snippet.

- **Quicktrack (`/quicktrack`)**
  - Modal-style page showing keyboard shortcut, manual timer controls, history.
  - Include static animation placeholder or GIF slot.

- **Automatic Tracking (`/automatic-tracking`)**
  - List of suggestions with accept/dismiss buttons (non-functional).
  - Pending vs applied sections.
  - Education panel on privacy.

- **Calendar (`/calendar`)**
  - Week view combined grid (static).
  - Highlight unmatched calendar event with CTA to “convert to entry.”

- **Pricing (`/pricing`)**
  - Plans from `pricing-plans.json`.
  - CTA buttons linking to mock checkout (could reuse `/pricing#signup` anchor).

- **Settings (`/settings`)**
  - Tabs: General, Automatic Tracking, Integrations.
  - Show connected calendar status, re-auth button (disabled).

## Theme Integration
- Create `lib/theme.ts` exporting tokens for colors and typography.
- Provide `ThemeProvider` (context) or use CSS variables set in `layout.tsx`.
- Buttons and cards pull spacing/border radius from tokens.

## Data Loading
- Use `async function loadData(file: string)` reading from `/data/*.json` via `import()` (works with static build).
- Pages fetch data in server components and pass to child components.

## Demo Script Alignment
- Navigation order for investor walkthrough: `/` → `/quicktrack` → `/automatic-tracking` → `/calendar` → `/pricing`.
- Ensure each page has copy matching script in `docs/investor-narrative.md`.

---

When switching to build mode, follow this plan to scaffold the prototype quickly while keeping visual consistency with the defined tokens.


