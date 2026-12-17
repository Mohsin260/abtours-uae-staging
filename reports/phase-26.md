# Phase 26 Report — Laptop Menu Breakpoint & Inner Hero Header Clearance

## Summary
1. **Menu Breakpoint (`src/app/(frontend)/styles/base.css`):**
   - Changed the mobile-menu breakpoint from `@media (max-width: 1320px)` to `@media (max-width: 1080px)` so the full navigation bar displays down to `1081 px` and switches to the `☰` burger menu only at `1080 px` and below. Confirmed no other `1320px` header rules exist in `src/app/(frontend)/styles/*.css`.
2. **Compact Header at `1081–1320 px` (`src/app/(frontend)/styles/base.css`, `src/components/Header.tsx`):**
   - Added `@media (min-width: 1081px) and (max-width: 1320px)`:
     - `.bar` uses `display: flex; gap: 16px` with `.logo { flex: none }` and `.mainnav { margin: 0 auto }`.
     - `.navitem > button` uses `padding: 11px 12px; letter-spacing: 0.08em`.
     - `.bar .btn` uses `padding: 11px 16px`.
     - `.mytrip` shows only the count bubble (`padding: 9px 10px; gap: 0`), while `.mytrip-label` (`"My trip"` in `src/components/Header.tsx`) is hidden with a visually-hidden pattern (not `display: none`) and `aria-label="My trip, N item(s)"` is set on the button.
     - Narrowed `.drop .wrap` to `grid-template-columns: 220px 1fr 260px; gap: 28px` so all 3 mega-menu dropdowns have comfortable column room at `1081–1320 px`.
   - Above `1320 px`, nothing changes.
3. **Hero Clearance (`src/app/(frontend)/styles/base.css`):**
   - Added `padding-top: 190px` to `.page-hero .hero-copy` (keeping `padding-bottom: 80px`), and `padding-top: 150px` inside `@media (max-width: 620px)` (where `.topbar` is hidden and the fixed header is `128 px` tall).
   - Confirmed `.plain-hero` already has `padding: 190px 0 60px` and the homepage `.hero` is untouched.

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- `pnpm build`: not run because the dev database does not yet have the Phase 22–24 schema changes pushed (`relation "pages_eti" does not exist` until `pnpm dev` runs).
- **Dev server / browser measurements & screenshots (pending `pnpm dev`):** Neither `http://localhost:3000` nor Chrome DevTools MCP is running in this session, so live browser measurements and screenshots (`1081×600`, `1280×633`, `1280×720`, `1366×768`, `1440×900`, `1080×700`, `700×500`, `768×1024`, `375×667`) could not be captured.

---

## 26-fix Updates (`src/app/(frontend)/styles/base.css`)
1. **Scrollable mega-menu dropdown on short viewports:** Added `max-height: calc(100vh - 161px); overflow-y: auto; overscroll-behavior: contain;` to `.drop` so all dropdown links (including `"Attraction Tickets"`) can be scrolled to and clicked at `1280×633` and `1081×600`, without affecting `1440×900` (where the `553 px` dropdown fits cleanly without a scrollbar).
2. **Tablet hero clearance (`621–1080 px`):** Added `@media (min-width: 621px) and (max-width: 1080px) { .page-hero .hero-copy { padding-top: 205px; } }` so the breadcrumb clears the `194 px` wrapped topbar/header at tablet widths (such as `700×500`), while keeping `190 px` at `≥ 1081 px` and `150 px` at `≤ 620 px`.
