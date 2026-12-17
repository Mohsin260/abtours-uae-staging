# 26: Show the menu tabs on laptops, and stop the logo overlapping the page title

## Request (from Mark)
A colleague on a Lenovo laptop using Chrome at 100% zoom has two problems:
1. **No menu tabs.** The header shows only the ☰ button, without UAE Experiences, International Holidays or B2B & Corporate. The tabs appear only at 90% zoom.
2. **Overlap.** On `/uae-experiences/dubai`, the logo sits on top of the breadcrumb ("Home › UAE Experiences › Dubai").

The owner wants the full menu to show down to a **1081 px** browser width (the ☰ menu only at 1080 px and below).

## What we found (verified in code and in the browser)
**Issue 1: menu breakpoint.**
- `src/app/(frontend)/styles/base.css` ~line 623 has `@media (max-width: 1320px)`, which hides `.mainnav` and shows `.burger`.
- Many laptops use 125–150% Windows display scaling, so Chrome is only about 1280 px wide at 100% zoom. At 90% zoom it's about 1420 px, above 1320. This matches Mark's report.
- I tested by forcing the full menu at 1081 px:
  - normally it fits: logo 24–204, nav 228–851, actions 866–1055;
  - **when the "My trip" button is visible** (`.mytrip.show`, `Header.tsx` ~line 205), the actions start at 734 and **overlap the nav**, which ends at 851. So the breakpoint can't simply be changed to 1080 px.
- A compact version I tested at 1081 px **fits with no overlap, with or without My trip**:
  - `.bar` becomes `display: flex; gap: 16px`, with `.logo { flex: none }` and `.mainnav { margin: 0 auto }`;
  - nav buttons get `padding: 11px 12px; letter-spacing: .08em`;
  - `.bar .btn` gets `padding: 11px 16px`;
  - My trip shows only its count bubble (label hidden visually, still readable by screen readers).
  - Result: logo 24–207, nav 223–785, actions 801–1042.

**Issue 2: hero overlap.**
- `.page-hero` (`min-height: min(76vh, 740px)`, content aligned to the bottom, `.hero-copy` without top padding; `base.css` ~716–804) is used by `src/components/PageHero.tsx`, which every inner page shares.
- The header is fixed on top: 161 px tall on desktop, 128 px on phones.
- On a short laptop screen the hero is short, so its content rises under the header. At 1081×600 the breadcrumb is at y=70, inside the header (which ends at 161). This is exactly Mark's screenshot.
- **The same bug happens on phones.** At 375×667 the breadcrumb is at y=50, under a header that ends at 128.
- I tested `.hero-copy { padding-top: 190px }`: the breadcrumb moved to y=190, clear of the header, and the hero grew a little taller only where needed.
- The homepage hero (`.hero.ch` / `.ch-copy`) doesn't have this problem: its first text is at y=214 at 1081×600. Don't change it.

## Build (CSS only, plus one small markup change for My trip)
1. **Breakpoint.** Change `@media (max-width: 1320px)` (the one that hides `.mainnav` and shows `.burger`) to `@media (max-width: 1080px)`. Check whether any other rule depends on 1320 px for the header, and keep them consistent.
2. **Compact header between 1081 and 1320 px.** Add `@media (min-width: 1081px) and (max-width: 1320px)` with the compact values above:
   - flex bar; logo not shrinking (keep its current size); nav centred with auto margins;
   - smaller nav button padding and letter-spacing;
   - smaller `.bar .btn` padding;
   - My trip as count only.
   - For My trip, wrap the words "My trip" in `Header.tsx` in a span (e.g. `<span className="mytrip-label">`) and hide it visually in this range with a visually-hidden pattern, not `display: none`, so screen readers still read it. Add an `aria-label` such as "My trip, N items" if that's cleaner.
   - Above 1320 px, nothing changes.
3. **Mega menu at 1081–1320 px.** Open each of the 3 dropdowns (`.drop`, grid `260px 1fr 320px`). Check that the links and featured card fit without overflow or clipped text. If they don't fit, narrow the side columns only in this range.
4. **Hero overlap.** Give `.page-hero .hero-copy` a top padding that clears the fixed header:
   - about 190 px above 620 px width;
   - about 150 px at 620 px and below, where the topbar is hidden and the header is 128 px.
   - Prefer a CSS variable such as `--header-h` if that's tidy.
   - Don't change the bottom padding or the large-screen look. At 1440×900 the hero must look the same as now.
   - Check `.plain-hero` pages (padding-top 190px already): there should be nothing to change, but confirm.

**Don't change:** the colours, fonts, header content or order, the topbar, the mobile menu (`.menu`), the homepage hero, or anything above 1320 px.

## Steps and checks
1. Make the changes, then run `pnpm lint` and `pnpm typecheck` (build if the dev DB allows).
2. On dev, check these widths and heights, measuring with the browser rather than by eye:
   - **1081×600:** full menu, nothing overlapping. Test both with and without My trip; add a trip item to make it appear.
   - **1280×720** (Mark's colleague's likely size): full menu, and the breadcrumb below the header on `/uae-experiences/dubai`.
   - **1366×768** and **1440×900:** looks the same as before.
   - **1080×700:** ☰ menu, which opens and closes correctly.
   - **768×1024** and **375×667:** ☰ menu; on `/uae-experiences/dubai` the breadcrumb is below the header.
   - Each mega menu open at 1081 and 1280.
3. Take screenshots of `/` and `/uae-experiences/dubai` at 1081×600, 1280×720 and 375×667.
4. Write `reports/phase-26.md` with the measurements and the screenshots. Commit, don't push.
