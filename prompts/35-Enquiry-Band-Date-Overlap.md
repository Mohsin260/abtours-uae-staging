# 35: Stop the "To" date overlapping "Interested in" in the enquiry band

## Request (from Mark)
"The field 'Interested in' on this form is overlapping with the other field." His screenshot shows the blue enquiry band ("Talk to us about DMC Services") on a B2B service page: the **To** date box runs under the **Interested in** box.

## Verified on live (uae.ab.tours/b2b-corporate/dmc-services, 22 Dec 2026)
The band is `src/components/EnquiryBand.tsx`. The travel dates come from `src/components/TravelDatesField.tsx` (`fieldset.travel-dates-group` > `.travel-dates-grid` > two `label.field`). The same component is used on every page that shows the band.

Measured in Chrome:

| Viewport | `.travel-dates-group` (x) | From input (x) | To input (x) | Interested in (x) | Overflow |
|---|---|---|---|---|---|
| 1440 × 900 | 671–953 (282 px) | 671–840 (170 px) | 850–1020 (170 px) | 967–1249 | To covers Interested in by **53 px** |
| 1024 × 768 | 437–674 (237 px) | 437–607 | 617–786 | (next column) | To runs **112 px** past its group |

**Cause:**
- `.travel-dates-grid` (`src/app/(frontend)/styles/sections.css` ~line 1948) is `grid-template-columns: 1fr 1fr`. A plain `1fr` track can't shrink below its content.
- The `label.field` grid items keep the default `min-width: auto`.
- So each date box holds its natural width (~170 px, the width of "dd/mm/yyyy" plus the calendar icon), and the pair (350 px) doesn't fit into its half of the band form (`.enquire form`, `base.css` ~line 1366, `1fr 1fr`).

**What doesn't work:** only shrinking the columns (`minmax(0, 1fr)`). This removes the overlap, but each date box drops to ~134 px and the date text gets cut ("dd-----yyyy"). Tested live.

**What works (tested live with injected CSS):**
- Give the travel-dates group the full row of the band form.
- From and To each take half of it (~284 px at 1440, ~239 px at 1024).
- Put Interested in on its own row below.

The result: no overlap and no clipped date text at 1440 or 1024.

## Build
1. `base.css`, in the `.enquire` rules: make the travel dates span the full row of the band form, and Interested in too:

   ```css
   .enquire form > .travel-dates-group { grid-column: 1 / -1; }
   ```

   Give the "Interested in" field the full row as well, so the form doesn't end with half an empty row. Do it with a class on that `label` in `EnquiryBand.tsx` (e.g. `className="field full"`; `.enquire .full` already exists and spans `1 / -1`).
2. `sections.css`, `.travel-dates-grid`: change to `grid-template-columns: repeat(2, minmax(0, 1fr));` and add `.travel-dates-grid .field { min-width: 0; }`. Then the date pair can never overflow its group in any form that uses `TravelDatesField`. Keep the existing `@media (max-width: 400px)` one-column rule.
3. Remove the comment and rule at `base.css` ~1376–1380 ("Keep each input on the bottom of its grid row, so 'Interested in' lines up with the From/To date inputs beside it") **only if** it is no longer needed once Interested in has its own row. If anything still relies on it, keep it and say why in the report.

**Don't change:**
- the band's colours, heading, text, buttons, or the order of the fields
- what the form sends, its validation, or `TravelDatesField`'s markup and props
- the Request a Quote page, the consultation and partner forms
- the quote drawer and `QuoteAside` beyond the shared `.travel-dates-grid` rule in step 2

## Checks
- `pnpm lint`, `pnpm typecheck`.
- On `/b2b-corporate/dmc-services` and one emirate page (e.g. `/uae-experiences/dubai`), at **1440 × 900, 1280 × 800, 1024 × 768, 768 × 1024 and 375 × 812**:
  - the To input's right edge is ≤ the right edge of `.travel-dates-group`;
  - no field's box overlaps another's (compare `getBoundingClientRect`);
  - the full placeholder or date ("dd/mm/yyyy" or e.g. "30/12/2026") and the calendar icon are visible, with nothing cut off (`scrollWidth` ≤ `clientWidth` on both date inputs).
- `TravelDatesField` is also used by `QuoteAside` and `QuoteDrawer`, so step 2 affects them too. Check one page with `QuoteAside` (e.g. a day-trip or package detail page) and the quote drawer (the header's "Request a Quote" button), at 1440 and 375. Their dates must look the same as before or better, with no clipped date text.
- Write `reports/phase-35.md` with the measurements at each size. **Commit, don't push.**
