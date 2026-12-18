# Phase 32 review (Claude, 18 Dec 2026)

Commit reviewed: `beaf9dc`. Verdict: **approved, OK to push.**

## Checked
- `base.css`:
  - `--wa-clearance: 92px`; `footer .bottom` gets it as bottom padding.
  - `body:has(select:focus, input:focus, textarea:focus) .wa` hides the button (opacity 0, pointer-events none), with a 0.25s fade. The existing global `prefers-reduced-motion` rule (line ~1728) turns the fade off.
  - At ≤620px: a 52px round icon, with the label visually hidden.
- `FloatingWhatsApp.tsx`: `aria-label="Chat with us on WhatsApp"`; the props are unchanged.
- No other files touched.

## Verified by Claude
- `pnpm lint` passes; `pnpm typecheck` passes.
- Applied the phase 32 CSS to the live `/uae-experiences/day-trips` page in the browser and measured:
  - **1024×768, scrolled to the end:** Privacy Policy, Terms and all 5 social icons are clear of the button. Their bottom edges are at y=673–676; the button starts at y=692.
  - **Real click on the Sort dropdown:** the button is hidden (pointer-events none; not visible in the screenshot). After clicking elsewhere it's back.
  - **375px:** the button is a 52×52 circle (x 299–351) and covers no footer link.
- Not checked: the aria-label (the TSX change isn't live yet). Check after the deploy.

## Note
The footer is 70px taller at the bottom (empty navy space) on every page. That's what makes room for the button.
