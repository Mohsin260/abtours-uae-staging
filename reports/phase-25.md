# Phase 25 Report — Prominent Section Pill Buttons & Inline Text Links

## Summary
1. **Level A — Section "see all" / "back to" links (`src/app/(frontend)/styles/base.css`, `src/templates/ResourcesTemplates.tsx`):**
   - Styled `.head > .link` as outlined pill buttons matching `.btn-line`: `border-radius: 999px`, `padding: 16px 24px`, `1px solid var(--night)`, `color: var(--night)`, `background: transparent`, `font-size: 12.5px`, `letter-spacing: 0.1em`, `font-weight: 500`, `text-decoration: none`, `flex-shrink: 0`, and hover fill `background: var(--blue); color: #fff; border-color: var(--blue); transform: translateY(-2px)` with the `.arrow` nudge.
   - Added dark-section `.head > .link` overrides (`.bg-navy`, `.cb2b`, `.cinema`) matching `.btn-ghost` (white border, white text, translucent white hover).
   - Changed the standalone `"Back to blog"` link at the end of blog posts (`src/templates/ResourcesTemplates.tsx:271`) from `className="link"` to `className="btn btn-line"`.
2. **Level B — Inline card & text links (`src/app/(frontend)/styles/base.css`, `src/app/(frontend)/styles/sections.css`):**
   - Updated `.link` to `color: var(--blue)`, `font-weight: 600`, `text-decoration: underline`, `text-decoration-thickness: 1.5px`, `text-underline-offset: 5px`, hover `color: var(--blue-deep)`, keeping `.arrow` and the arrow nudge.
   - Kept `.cspin .spin-out .link` (`color: var(--night)`) and `.cb2b .link` (`color: #fff`, plus `.cb2b .link:hover { color: var(--sun); }`) readable on their respective backgrounds with the new 1.5 px underline.
3. **Unchanged:**
   - Added `header .link` override in `base.css` so the mega-menu `"Overview"` link (`src/components/Header.tsx:161`) keeps its exact original look (`color: var(--navy); font-weight: 500; text-decoration: none;`).
   - Left `.btn` buttons, footer, form submit buttons, and WhatsApp button untouched.

## Complete `className="link"` Audit (49 Occurrences)

| # | File & Line | Text / Context | Level | Reason |
|---|---|---|---|---|
| 1 | `src/app/(frontend)/not-found.tsx:24` | `Explore →` (404 card) | B | Inline card CTA |
| 2 | `src/app/(frontend)/not-found.tsx:32` | `Explore →` (404 card) | B | Inline card CTA |
| 3 | `src/app/(frontend)/not-found.tsx:40` | `Explore →` (404 card) | B | Inline card CTA |
| 4 | `src/app/(frontend)/not-found.tsx:48` | `Explore →` (404 card) | B | Inline card CTA |
| 5 | `src/components/blocks/B2BAccordionBlock.tsx:79` | `Request a quote →` (inside `.cb2b` accordion row) | B | Inline action on dark section (`.cb2b .link`, white + underline) |
| 6 | `src/components/blocks/GuidesGridBlock.tsx:31` | `All travel guides →` (`.head > .link`) | A | Section header link to full list |
| 7 | `src/components/blocks/GuidesGridBlock.tsx:55` | `Read the guide →` (guide card) | B | Inline card link |
| 8 | `src/components/blocks/HolidayStylesFilterBlock.tsx:125` | `Explore all holidays →` (`.head > .link`) | A | Section header link to full list |
| 9 | `src/components/blocks/HolidayStylesFilterBlock.tsx:184` | `Get a quote →` (card action) | B | Inline card action |
| 10 | `src/components/blocks/PackagesStackBlock.tsx:33` | `All UAE packages →` (`.head > .link`) | A | Section header link to full list |
| 11 | `src/components/blocks/SpinCompassBlock.tsx:104` | `Add to my trip →` (inside `.cspin .spin-out`) | B | Inline action on yellow background (`.cspin .spin-out .link`, night + underline) |
| 12 | `src/components/blocks/SpinCompassBlock.tsx:107` | `Spin again` (inside `.cspin .spin-out`) | B | Inline action on yellow background (`.cspin .spin-out .link`, night + underline) |
| 13 | `src/components/blocks/ThingsToDoBlock.tsx:107` | `All UAE experiences →` (`.head > .link`) | A | Section header link to full list |
| 14 | `src/components/blocks/ThingsToDoBlock.tsx:174` | `Get a quote →` (card action) | B | Inline card action |
| 15 | `src/components/DestinationCard.tsx:45` | `Get a quote →` (destination card) | B | Inline card action |
| 16 | `src/components/FilterableListing.tsx:317` | `Clear filters` (filter bar button) | B | Inline filter bar action |
| 17 | `src/components/GeneralBlockRenderer.tsx:174` | `Explore →` (linkCard) | B | Inline card link |
| 18 | `src/components/GeneralBlockRenderer.tsx:367` | `See details →` (item card) | B | Inline card link |
| 19 | `src/components/GeneralBlockRenderer.tsx:372` | `Request a quote →` (item card) | B | Inline card action |
| 20 | `src/components/GeneralBlockRenderer.tsx:515` | External website link (partner/logo card) | B | Inline card link |
| 21 | `src/components/GeneralBlockRenderer.tsx:696` | `Read more →` (blog card) | B | Inline card link |
| 22 | `src/components/GeneralBlockRenderer.tsx:767` | CTA label (`Start →` etc., `.cta3` card) | B | Inline card link (preserves inline `color: fg`) |
| 23 | `src/components/Header.tsx:161` | `Overview →` (header mega-menu) | Unchanged | Header/nav links excluded per spec (`header .link`) |
| 24 | `src/components/OverviewTemplate.tsx:26` | `Explore →` (overview card) | B | Inline card link |
| 25 | `src/components/PackageRows.tsx:47` | `See the itinerary →` (package row) | B | Inline row link |
| 26 | `src/components/QuoteAside.tsx:130` | `Book a consultation` (sidebar note) | B | Inline text link |
| 27 | `src/templates/ContactAndLegalTemplates.tsx:26` | `Start →` (`.cta3` dark card) | B | Inline card link (preserves inline `#fff` + underline) |
| 28 | `src/templates/ContactAndLegalTemplates.tsx:37` | `Book →` (`.cta3` dark card) | B | Inline card link (preserves inline `#fff` + underline) |
| 29 | `src/templates/ContactAndLegalTemplates.tsx:48` | `Enquire →` (`.cta3` light card) | B | Inline card link |
| 30 | `src/templates/DayTripsListTemplate.tsx:74` | `Request a quote →` (day trip card) | B | Inline card action |
| 31 | `src/templates/DestinationDetailTemplate.tsx:189` | `See all →` (`.head > .link`) | A | Section header link to style list |
| 32 | `src/templates/EmirateTemplate.tsx:165` | `All activities in {emirate} →` (`.head > .link`) | A | Section header link to full list |
| 33 | `src/templates/EmirateTemplate.tsx:204` | `See details →` (activity/trip card) | B | Inline card link |
| 34 | `src/templates/EmirateTemplate.tsx:207` | `Request a quote →` (activity/trip card) | B | Inline card action |
| 35 | `src/templates/EmirateTemplate.tsx:222` | `All UAE packages →` (`.head > .link`) | A | Section header link to full list |
| 36 | `src/templates/EmirateTemplate.tsx:235` | `All tickets →` (`.head > .link`) | A | Section header link to full list |
| 37 | `src/templates/EmirateTemplate.tsx:269` | `See details →` (ticket card) | B | Inline card link |
| 38 | `src/templates/EmirateTemplate.tsx:274` | `Request a quote →` (ticket card) | B | Inline card action |
| 39 | `src/templates/ItemDetailTemplate.tsx:182` | `See details →` (related activity card) | B | Inline card link |
| 40 | `src/templates/ItemDetailTemplate.tsx:187` | `Request a quote →` (related activity card) | B | Inline card action |
| 41 | `src/templates/ResourcesTemplates.tsx:44` | `Read the guide →` (guide card) | B | Inline card link |
| 42 | `src/templates/ResourcesTemplates.tsx:107` | `All guides →` (`.head > .link`) | A | Section header link to full list |
| 43 | `src/templates/ResourcesTemplates.tsx:125` | `Explore →` (related experience card) | B | Inline card link |
| 44 | `src/templates/ResourcesTemplates.tsx:138` | `All guides →` (`.head > .link`) | A | Section header link to full list |
| 45 | `src/templates/ResourcesTemplates.tsx:160` | `Read the guide →` (more guides card) | B | Inline card link |
| 46 | `src/templates/ResourcesTemplates.tsx:217` | `Read more →` (blog card) | B | Inline card link |
| 47 | `src/templates/ResourcesTemplates.tsx:271` | `Back to blog →` (article footer, changed to `btn btn-line`) | A | Standalone section-end link back to list |
| 48 | `src/templates/TicketsTemplate.tsx:69` | `See details →` (ticket card) | B | Inline card link |
| 49 | `src/templates/TicketsTemplate.tsx:74` | `Request a quote →` (ticket card) | B | Inline card action |

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- `pnpm build`: not run after Phase 25 edits because Next.js `Collecting page data` queries the dev database (`relation "pages_eti" does not exist` until `pnpm dev` pushes Phase 22–24 schema changes).
- **Dev server / screenshots (pending `pnpm dev`):** Neither `http://localhost:3000` nor Chrome DevTools MCP is running in this session, so before/after screenshots at 1440 px and 375 px could not be captured.
