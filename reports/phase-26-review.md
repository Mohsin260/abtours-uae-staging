# Phase 26 review: laptop menu and hero overlap

Commit reviewed: `bd3fcf9`. **Verdict: good, but needs one small fix before pushing** (see "Fix needed").

## Checked against prompt 26
| Item | Result |
|---|---|
| Breakpoint 1320 → 1080 (`.mainnav` hidden, `.burger` shown) | OK |
| Compact header 1081–1320 (flex bar, smaller padding, My trip as count only) | OK, exactly as specified |
| My trip label visually hidden (not `display: none`) and `aria-label` added | OK |
| Mega menu columns narrowed in 1081–1320 | OK, no horizontal overflow |
| `.page-hero .hero-copy` top padding 190 / 150 (≤620) | OK |
| Nothing changed above 1320 px or on the homepage hero | OK |
| Lint and typecheck | Pass (I re-ran both). Build not run (dev DB, known) |
| Browser checks | **Not done by Antigravity**. I did them (below) |

## Reviewer checks
I applied the exact phase 26 CSS and markup change to the live site in the browser pane and measured each case.

| Size | Result |
|---|---|
| 1081×600, no My trip | Full menu. Logo 24–207, nav 253–815, buttons 861–1042. No overlap |
| 1081×600, with My trip | Full menu. Nav 225–787, buttons 805–1042. No overlap |
| 1081×600 breadcrumb | y=190, below the header (ends 161). **Mark's overlap is fixed** |
| 1080×700 | ☰ menu shows, opens and closes |
| 1440×900 | Same as before the change (breadcrumb 273, hero 684 px, with and without phase 26) |
| 768×1024 | ☰ menu. Breadcrumb y=371, below the header (194) |
| 375×667 | ☰ menu. Breadcrumb y=150, below the header (128); was y=50 before. No sideways scroll |

## Fix needed (new problem found)
1. **The "UAE Experiences" dropdown is cut off on short laptop screens.**
   - The dropdown is 553 px tall and starts under the 161 px header. The header is fixed, so the page can't be scrolled to reach the rest of it.
   - At **1280×633** (a typical 1920×1080 laptop at 150% scaling, with Chrome's bars), the last row of links ends at y=651, below the visible area. At **1081×600**, "Attraction Tickets" ends at y=674.
   - Before phase 26 these sizes used the ☰ menu, which scrolls, so this is new.
   - Fix (tested, works): `.drop { max-height: calc(100vh - 161px); overflow-y: auto; overscroll-behavior: contain; }`. The dropdown then scrolls, and "Attraction Tickets" was reachable at y=559.
   - Header height stays 161 px when scrolled (checked), so the value is safe for all widths where the dropdown shows (≥1081 px).
2. **Minor: tablet header is taller than 190 px.** Between about 621 and 1080 px the topbar wraps to 2 lines, so the header is 194 px. At 700×500 the breadcrumb (y=190) slightly touches the header.
   - Fix: use `padding-top: 205px` for 621–1080 px (keep 190 at ≥1081, 150 at ≤620).

Prompt: `prompts/26-fix.md`.

## Fix review (commit `0e005b5`): approved
The changes match `prompts/26-fix.md` exactly: `.drop` gets `max-height: calc(100vh - 161px); overflow-y: auto; overscroll-behavior: contain`, and `.page-hero .hero-copy` gets `padding-top: 205px` at 621–1080 px. Lint and typecheck pass.

I checked by applying all of phase 26 to the live site in the browser pane:

| Size | Result |
|---|---|
| 1280×633 | "UAE Experiences" dropdown scrolls; after scrolling, the lowest link sits at y=605 (visible, clickable). The other 2 dropdowns fit without scrolling |
| 1081×600 | The dropdown ends exactly at the screen bottom (600) and scrolls; the last link is at y=559 |
| 1440×900 | All 3 dropdowns fit with no scrollbar (bottom 703 / 474 / 474); breadcrumb unchanged at y=273 |
| 700×500 | Breadcrumb y=205, below the header (194) |

**Verdict: phase 26 plus the fix is ready to push.**
