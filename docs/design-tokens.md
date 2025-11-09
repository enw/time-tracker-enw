# Design Tokens & Layout (Phase 1 Prototype)

This guide defines the visual system for the solo freelancer prototype. Tokens should be mirrored in the Next.js theme file when we move to build mode.

## Color Palette

| Token | Value | Usage |
| --- | --- | --- |
| `color.primary` | `#3B68FF` | Primary actions, links, active timer |
| `color.primarySoft` | `#E8EEFF` | Backgrounds, pills, active states |
| `color.accent` | `#12B76A` | Success states, “hours gained” badges |
| `color.warning` | `#F79009` | Reminders to review suggestions |
| `color.danger` | `#D92D20` | Error banners |
| `color.neutral.900` | `#0B1220` | Headings, timer readouts |
| `color.neutral.700` | `#344054` | Body text |
| `color.neutral.500` | `#667085` | Secondary text, helper copy |
| `color.neutral.200` | `#EAECF0` | Borders, dividers |
| `color.surface` | `#FFFFFF` | Card backgrounds |
| `color.surfaceMuted` | `#F9FAFB` | Page background |

## Typography

| Token | Style | Usage |
| --- | --- | --- |
| `font.family` | `"Inter", "SF Pro Text", system-ui` | Global |
| `font.weight.medium` | 500 | Buttons, Quicktrack labels |
| `font.weight.semibold` | 600 | Section headings |
| `font.weight.bold` | 700 | Hero stats |
| `text.display` | 40px / 48px, semibold | Dashboard hero metric |
| `text.h1` | 28px / 36px, semibold | Page titles |
| `text.h2` | 22px / 30px, semibold | Section headers |
| `text.body` | 16px / 24px, medium | Primary body copy |
| `text.small` | 14px / 20px, medium | Secondary text, labels |
| `text.mono` | 16px / 24px, medium, `font-family: "JetBrains Mono", monospace` | Timer counters |

## Spacing & Sizing

- Base unit: **4px**. Prefer multiples (4, 8, 12, 16, 24, 32).
- Container max widths:
  - Dashboard: `1040px`.
  - Timeline/automatic tracking: `960px`.
- Card padding: `24px` desktop, `16px` mobile.
- Border radius: `12px` cards, `8px` inputs, `999px` for pills.
- Drop shadow for elevated cards: `0 12px 32px rgba(15, 23, 42, 0.08)`.

## Layout Grid

- Desktop layout: 12 columns, 80px gutter overall, content areas centered.
- Tablet layout: 8 columns, 24px gutters, cards stack vertically.
- Mobile layout: single column, 16px margin edges.

## Component Primitives

- **Card**: Surface with shadow, optional header icon, `gap: 16px`.
- **Tab Switcher**: Underline indication using `color.primary`.
- **Badge**: Rounded pill using `color.primarySoft` background + `color.primary` text.
- **Timeline Row**: Left accent bar using project color; includes time, label, source chip (Calendar/App/Manual).
- **CTA Button**: Primary color background, medium weight, 12px radius; hover lighten by 8%.
- **Keyboard Shortcut**: Pill with `color.surface` background, `color.neutral.700` border.

## Iconography

- Use `lucide` outline icons for prototype (e.g., timer, calendar, bolt).
- Icon sizing: 20px for inline, 32px for hero sections.

## Motion & States

- Hover transitions: 150ms ease-out on transforms and color.
- Quicktrack panel slide-in from bottom-right, 250ms ease.
- Skeleton placeholders for data loading (bars with `color.primarySoft`).

---

When building the Next.js prototype, create a `theme.ts` exporting these tokens and share across components. See `docs/mock-data.md` (pending) for data expectations.


