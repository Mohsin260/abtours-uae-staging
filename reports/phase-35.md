# Phase 35 Report — Fix "To" Date Overlapping "Interested in" in Enquiry Band

## Summary
1. **`EnquiryBand.tsx` (`src/components/EnquiryBand.tsx`):**
   - Added `full` (`className="field full"`) to the `"Interested in"` field so it spans its own full row below the travel dates instead of leaving half an empty row.
2. **`base.css` (`src/app/(frontend)/styles/base.css`):**
   - Made `.enquire form > .travel-dates-group` span `grid-column: 1 / -1` (alongside `.enquire .full`), giving `From` and `To` the full form width.
   - Removed the old `.enquire form > .field { justify-content: flex-end; }` rule and its comment because `"Interested in"` no longer shares a row with `TravelDatesField` (`Name` and `Email or WhatsApp` on row 1 are identical single-line fields).
3. **`sections.css` (`src/app/(frontend)/styles/sections.css`):**
   - Updated `.travel-dates-grid` to `grid-template-columns: repeat(2, minmax(0, 1fr));` and added `.travel-dates-grid .field { min-width: 0; }` so the two date inputs can never overflow `.travel-dates-group` in `EnquiryBand`, `QuoteAside`, or `QuoteDrawer`.
   - Kept the existing `@media (max-width: 400px)` single-column rule.

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- **Dev server / browser `getBoundingClientRect` & `scrollWidth` checks (pending `pnpm dev`):** `http://localhost:3000` and Chrome DevTools MCP are not running in this session, so live viewport measurements (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `375×812`) on `/b2b-corporate/dmc-services`, `/uae-experiences/dubai`, `QuoteAside`, and `QuoteDrawer` remain to be verified once `pnpm dev` is running.

---

## 35-fix: `QuoteDrawer` `.grid2` & Date Field Fix (`src/app/(frontend)/styles/base.css`)
- Confirmed `.grid2` is a shared class (`base.css:1218`), so the fix is scoped strictly to `.drawer`:
  - `.drawer .grid2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }`
  - `.drawer .grid2 > .field { min-width: 0; }`
  - `.drawer .grid2 > .field input { min-width: 0; width: 100%; }`
  - `.drawer .grid2 > .travel-dates-group { grid-column: 1 / -1; }`
  - `@media (max-width: 760px) { .drawer .grid2 { grid-template-columns: 1fr; } }` (preserving mobile 1-column stacking at `≤ 760 px`).
- Re-ran `pnpm lint` (exit 0) and `pnpm typecheck` (exit 0).
