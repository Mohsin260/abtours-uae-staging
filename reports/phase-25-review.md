# Phase 25 review: prominent link buttons

Commit reviewed: `56eb5a5`. **Verdict: approved, ready to push.**

## Checked against prompt 25
| Item | Result |
|---|---|
| A: `.head > .link` becomes an outlined pill matching `.btn-line` (night border, 16×24 padding, blue fill on hover, arrow nudge) | OK |
| A: dark-section version (`.bg-navy`, `.cb2b`, `.cinema`) like `.btn-ghost` | OK |
| A: "Back to blog" changed to `btn btn-line` | OK |
| B: `.link` becomes blue, weight 600, 1.5px underline with 5px offset, hover `--blue-deep` | OK |
| `.cb2b .link` (white) and `.cspin .spin-out .link` (night) still override | OK. A sun-yellow hover was added for `.cb2b` |
| Header mega-menu "Overview" link keeps its old look (`header .link`) | OK. The only other `<header>` is in the admin dashboard, which doesn't use `.link` |
| `.btn`, footer, forms and WhatsApp untouched | OK |
| All 49 uses classified A, B or unchanged | OK. Matches my own grep |
| Only CSS plus 1 class change | OK. 3 source files |

## Reviewer checks
I applied the phase 25 CSS on the live site in the browser and checked every visible `.link` and `.btn-line` against the background behind it.
- **22 pages at 1440 px:** homepage, Sharjah, Dubai, UAE experiences, UAE packages list and detail, tickets, day trips, an activity, International Holidays, cruises, a destination, B2B overview and MICE, resources, guides list and a guide, blog list and a post, contact, about, and the 404 page.
  - **No link fell below a 4.5:1 contrast ratio.** That includes the dark B2B section and the dark contact cards.
- **Pills appear where intended:**
  - Sharjah and Dubai: All activities, All UAE packages, All tickets;
  - homepage: View all, All UAE packages, All holidays, All guides;
  - destination: See all;
  - guide: All guides.
- **375 px (Sharjah):** the 3 pills sit under their headings (widths 172–295 px within a 375 px screen), and the page doesn't scroll sideways.
- A screenshot of the Sharjah activities section matches the intent: the outlined pill, with blue underlined "See details" and "Request a quote" links in the cards.
- `pnpm lint` and `pnpm typecheck` pass.

## Not verified
- `pnpm build` wasn't run, because the dev database is missing the phase 22 tables (known, separate issue).
- The CSS was tested by injecting it into live pages, not on a dev build. After the push, recheck the Sharjah page on live.
