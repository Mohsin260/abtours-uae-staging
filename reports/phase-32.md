# Phase 32 Report — Floating WhatsApp Footer & Sort Overlap Fix

## Summary
1. **Footer Clearance (`src/app/(frontend)/styles/base.css`):**
   - Added `--wa-clearance: 92px;` to `:root` (`52 px` button height + `24 px` bottom offset + `16 px` gap).
   - Updated `footer .bottom` padding from `22px 24px` to `22px 24px var(--wa-clearance)` so the last footer row (`Privacy Policy` and `Terms`) sits above the fixed `.wa` button when scrolled to the bottom at every screen size.
2. **Hide While Using Form Controls (`src/app/(frontend)/styles/base.css`):**
   - Added `transition: opacity 0.25s var(--ease);` on `.wa` and `body:has(select:focus, input:focus, textarea:focus) .wa { opacity: 0; pointer-events: none; }` so `.wa` fades out and becomes non-interactive whenever a `select` (such as Sort or quick filters), `input`, or `textarea` has focus, and returns when focus leaves.
   - `prefers-reduced-motion: reduce` disables transitions globally (`transition: none !important`), so hide/show is instant when reduced motion is preferred.
3. **Compact Round Icon on Phones (`≤ 620 px`, `src/app/(frontend)/styles/base.css`, `src/components/FloatingWhatsApp.tsx`):**
   - Added `aria-label={`${label} on WhatsApp`}` (`"Chat with us on WhatsApp"` by default) on `.wa` in `src/components/FloatingWhatsApp.tsx`, keeping `smallLabel` and `label` intact.
   - Inside `@media (max-width: 620px)` in `base.css`, styled `.wa` as a `52 × 52 px` circle (`border-radius: 50%; padding: 0; justify-content: center; gap: 0;`) and visually hid `.wa span` (accessible to screen readers). Desktop and tablet keep the full pill.

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- **Dev server / browser `getBoundingClientRect` checks (pending `pnpm dev`):** `http://localhost:3000` and Chrome DevTools MCP are not running in this session, so live `getBoundingClientRect` measurements (`1024×768`, `1440×900`, `375 px`) and interactive Sort focus checks remain to be verified once `pnpm dev` is running.
