# Phase 35 review: enquiry band date overlap

Reviewed 22 Dec 2026, commit b410d7d.

## Verdict: band approved; one fix needed in the quote drawer before pushing

The code matches the prompt. typecheck and eslint are clean. The report could not measure in a browser, so I measured on the live site with the committed CSS injected in the same order as the stylesheets (including the existing `@media (max-width: 400px)` rule).

### Enquiry band (`/b2b-corporate/dmc-services`)
| Viewport | Before: "To" overflow | After: date width | After: overlap |
|---|---|---|---|
| 1440 × 900 | 53 px over "Interested in" | 282 px each | none |
| 1280 × 800 | — | 282 px each | none |
| 1024 × 768 | 112 px | 237 px each | none |
| 768 × 1024 | — | 322 px each | none |
| 430 × 932 | 27 px | 160 px each, text fully visible | none |
| 375 × 812 | — (stacked) | stacked, 277 px each | none |

### QuoteAside (`/uae-experiences/day-trips/east-coast-fujairah`, 1440)
Before, "To" overflowed by 31 px. After, the dates are 154 px each, with "dd-----yyyy" and the calendar icon fully visible. Approved.

### QuoteDrawer: fix needed
The drawer (520 px wide, 36 px padding) puts "Phone / WhatsApp" and `TravelDatesField` side by side in a `.grid2`.
- Before this phase, "To" overflowed by 112 px and the drawer scrolled sideways (scrollWidth 638 vs 520).
- After this phase there's no overflow from the dates, but each date box is only **114 px**, so the date text is cut ("dd-----y").
- **Separate issue, from before this phase:** every `.drawer .grid2` row is 490 px of content in a 448 px space. Plain inputs keep their natural minimum width, so the right-hand fields (e.g. Email) are cut off at the drawer edge and the drawer scrolls sideways.

## Fix request (apply only this)
In `src/app/(frontend)/styles/base.css`, next to the `.drawer form` rules, add:

```css
.drawer .grid2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.drawer .grid2 > .field {
  min-width: 0;
}
.drawer .grid2 > .field input {
  min-width: 0;
  width: 100%;
}
.drawer .grid2 > .travel-dates-group {
  grid-column: 1 / -1;
}
```

Check where `.grid2` is declared first. If it's a shared class whose base rule already sets the columns, keep these rules scoped to `.drawer` as written, and don't change the shared rule.

Tested live at 1440 with these rules injected:
- drawer scrollWidth = clientWidth (505), so no sideways scroll;
- all `.grid2` rows are 433 px (inside the drawer);
- From/To are on their own row, 212 px each, with the full date visible;
- at 375 the drawer is unchanged (dates stacked, 303 px each, no overflow).

Phone / WhatsApp is left alone on its row. That's expected.

After the fix: `pnpm lint`, `pnpm typecheck`. Add the drawer result to `reports/phase-35.md`. Commit, don't push.

---

## Recheck after the drawer fix (commit 7ea38b5): approved, ready to push

Antigravity also added `@media (max-width: 760px) { .drawer .grid2 { grid-template-columns: 1fr; } }`. That's correct and needed: `.drawer .grid2` outranks the shared `.grid2` phone rule, so without it the drawer would have shown two columns on phones. My own injected test missed that.

Measured on live with the committed CSS (phase 35 + fix) injected in file order, drawer open:

| Viewport | Drawer scroll / client width | `.grid2` columns | From / To | Fields past the edge |
|---|---|---|---|---|
| 1440 × 900 | 505 / 505 | 2 | 212 px each | 0 |
| 1024 × 768 | 505 / 505 | 2 | 212 px each | 0 |
| 768 × 1024 | 520 / 520 | 2 | 219 px each | 0 |
| 375 × 812 | 375 / 375 | 1 (as before) | 303 px each, stacked | 0 |

typecheck is clean. Phase 35 is ready to push. The commits are authored as Beetrix360, so push them re-authored as ablimo24x7.
