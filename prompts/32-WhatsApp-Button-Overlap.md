# 32: Stop the floating WhatsApp button covering the footer links and the Sort dropdown

## Request (from Mark)
"WhatsApp Overlap: Covers Privacy/Terms & Sort dropdowns."

## Verified on live (uae.ab.tours, 18 Dec 2026)
The button is `.wa` (`src/components/FloatingWhatsApp.tsx`), styled in `src/app/(frontend)/styles/base.css` ~line 1587. It is `position: fixed; right: 24px; bottom: 24px`, about 153 × 52 px.

Measured overlaps:
- **Laptop 1024 × 768, `/uae-experiences/day-trips`, scrolled to the end:** the button (x 832–985, y 692–744) sits **on top of "Privacy Policy" and "Terms"** in `footer .bottom` (x 856–985, y 721–746). On desktop those links are bottom-right, exactly where the button is, so at the end of every page they can't be clicked.
- **Sort dropdown:** on laptop, Sort is the right-most filter (x 815–985), in the same column as the button. Whenever it is in the bottom ~80 px of the screen, it's covered. On phones (375 px) Sort is full width, and the button covers its right half there.
- On phones the footer links are left-aligned and are **not** covered.

## Build
1. **Footer:** at the end of the page, the last footer row must sit **above** the button.
   - Add bottom space to `footer .bottom` (or `footer`) equal to the button's height plus its 24 px offset plus a 16 px gap (about 92 px), at every screen size.
   - Use a CSS custom property (for example `--wa-clearance`) so the value lives in one place.
   - The footer's look otherwise stays the same.
2. **While a visitor is using a form control, hide the button.** When a `select`, `input` or `textarea` anywhere on the page has focus (`:focus-within` on the page, or a small `focusin`/`focusout` listener), fade the button out and make it non-interactive (`opacity: 0; pointer-events: none`). Bring it back when focus leaves.
   - This covers the Sort and filter dropdowns and all enquiry forms.
   - Respect `prefers-reduced-motion`: no fade, just hide and show.
3. **Phones (≤ 620 px):** show the button as a **round icon only** (about 52 px), with the label text visually hidden.
   - Keep an accessible name such as `aria-label="Chat with us on WhatsApp"` at every size.
   - Desktop and tablet keep the current pill with "Need help? / Chat with us".

**Don't change:** the WhatsApp number or link, the button colours, the toast, or any other component. Note: the visible `.wa` label is in `FloatingWhatsApp.tsx`; keep its `smallLabel`/`label` props working.

## Checks
- `pnpm lint`, `pnpm typecheck`.
- At 1024 × 768 and 1440 × 900, scroll to the end of `/uae-experiences/day-trips`: "Privacy Policy" and "Terms" don't overlap the button. Compare the `getBoundingClientRect` values.
- Click into the Sort select: the button disappears; click elsewhere: it comes back.
- At 375 px the button is a round icon, and it doesn't cover the footer links.
- Write `reports/phase-32.md`. Commit, don't push.
