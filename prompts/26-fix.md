# 26 fix: dropdown cut off on short laptop screens, and tablet hero spacing

Read `reports/phase-26-review.md` first. Change only `src/app/(frontend)/styles/base.css`.

## 1. Mega menu dropdown must scroll when the screen is short
**Problem (measured):**
- The "UAE Experiences" dropdown (`.drop`, ~line 449) is about 553 px tall and opens below the fixed 161 px header.
- On a 1280×633 screen its last links end at y=651, so they're off-screen and can't be reached, because the header is fixed and the page doesn't scroll.

**Fix:** add these to the existing `.drop` rule:
```css
max-height: calc(100vh - 161px);
overflow-y: auto;
overscroll-behavior: contain;
```
- 161 px is the header height whenever the full menu shows (≥1081 px), including after scrolling. If you prefer, use a CSS variable for it.
- Don't change anything else in the dropdown.

## 2. Hero top padding for tablet widths
**Problem:** between 621 and 1080 px the topbar wraps to 2 lines, so the header is 194 px tall. The 190 px `padding-top` on `.page-hero .hero-copy` leaves the breadcrumb touching the header (measured at 700×500).

**Fix:** add `@media (min-width: 621px) and (max-width: 1080px) { .page-hero .hero-copy { padding-top: 205px; } }`. Keep 190 px at ≥1081 and 150 px at ≤620.

## Checks
- `pnpm lint` and `pnpm typecheck`.
- On dev, open each of the 3 dropdowns at 1280×633 and 1081×600. The dropdown must end at the bottom of the screen and scroll, with the last link (e.g. "Attraction Tickets") clickable.
- At 1440×900 the dropdowns look exactly as before, with no scrollbar.
- At 700×500 on `/uae-experiences/dubai`, the breadcrumb starts below the header.
- Add the results to `reports/phase-26.md`. Commit, don't push.
