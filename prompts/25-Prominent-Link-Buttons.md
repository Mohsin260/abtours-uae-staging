# 25: Make the text links ("All UAE packages →") prominent

## Request (from the client meeting)
"All buttons in different pages are not prominent." Mark circled 2 examples on the Sharjah emirate page:
- "ALL ACTIVITIES IN SHARJAH →" (`src/templates/EmirateTemplate.tsx` ~line 165)
- "ALL UAE PACKAGES →" (`EmirateTemplate.tsx` ~line 222)

## What we found (verified in the code)
- Both use `className="link"`. The style is in `src/app/(frontend)/styles/base.css` ~line 218:
  - DM Mono, 12px, uppercase, `color: var(--navy)`, `font-weight: 500`;
  - no border, no background, no underline;
  - on a cream or sand background, it reads like a caption, not a button.
- `className="link"` is used about **49 times** across `src/templates`, `src/components` and `src/components/blocks` (list with `grep -rn 'className="link' src`). Context overrides:
  - `sections.css` ~1058: `.cspin .spin-out .link` uses the night colour;
  - ~1373: `.cb2b .link` is white on a dark background;
  - ~2208: `.cta3 .link` has `margin-top: auto`.
- Existing button styles in `base.css` (~156–216): `.btn` with `.btn-green`, `.btn-sun`, `.btn-ghost` and `.btn-line`. `.btn-line` is a pill with a night border, transparent background and a blue hover fill.

## Build: two levels, using CSS only where possible
**A. Section "see all" links become outlined pill buttons.** These are `.link` elements that sit in a section header (`.head`) or alone at the end of a section and lead to a full list, for example "All UAE packages", "All activities in {emirate}", all tickets, all travel guides, and "Back to {style}".
- Give them the same look as `.btn-line`: pill shape, `1px solid var(--night)` border, padding like `.btn` (`16px 24px`), same font, hover `background: var(--blue); color: #fff; border-color: var(--blue)`, and the arrow nudge on hover.
- Use one shared selector (for example `.head > .link`), or add `btn btn-line` to those elements. Don't create a new colour or font.
- On dark sections, use the light version: white border and white text, with the hover like `.btn-ghost`.

**B. Inline card and text links stay text links, but stronger.** For example "See the itinerary →" and "Get a quote →" inside cards.
- Use `color: var(--blue)` and `font-weight: 600`, with an underline: `text-decoration: underline`, `text-decoration-thickness: 1.5px`, `text-underline-offset: 5px`.
- Hover: `color: var(--blue-deep)`.
- Keep the arrow.
- Keep the existing context overrides working:
  - `.cb2b .link` stays white, with an underline;
  - `.cspin .spin-out .link` stays readable on its background.

**Don't change:** `.btn` buttons, the header and navigation (`src/components/Header.tsx` ~line 161 uses `.link`: check what it is and leave its look unchanged), the footer, form submit buttons, the WhatsApp button, or any layout and spacing beyond what the new padding needs.

## Steps
1. Go through all ~49 `className="link"` uses, and in the report list each one as **A**, **B** or **unchanged**, with a reason.
2. Make the change, using CSS in `base.css`, plus class changes in the TSX only where a shared CSS selector can't reach the element.
3. Check that nothing wraps badly or overlaps: section headers with the pill must still align on the right at 1440 px and wrap neatly under the heading at 768 and 375 px.
4. Run `pnpm lint`, `pnpm typecheck` and `pnpm build`. On dev, take before and after screenshots at 1440 and 375 px of:
   - `/uae-experiences/sharjah` (Mark's 2 examples);
   - `/uae-experiences/dubai`;
   - `/uae-experiences/uae-packages`;
   - `/international-holidays/cruises`;
   - one destination detail page;
   - `/resources`;
   - `/b2b-corporate` (dark section);
   - the homepage.
5. Write `reports/phase-25.md` with the A/B/unchanged list and the screenshots. Commit, don't push.
