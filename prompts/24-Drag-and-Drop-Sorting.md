# 24: Drag-and-drop ordering in the CMS

## Request (from Mark)
"Please add a drag-and-drop sorting feature in the CMS to allow us to manually reorder these content items, with the changes automatically reflected on the website."

His screenshots show these CMS lists: **UAE Packages**, **Tickets**, **Activities** and **Destinations**.

## What we found (verified in the code)
- Payload 3.94.1 has built-in drag-and-drop ordering: `orderable: true` on a collection config (`node_modules/payload/dist/collections/config/types.d.ts`, ~line 598, marked experimental).
  - It adds a hidden `_order` text field that uses fractional indexing, plus a beforeChange hook (`node_modules/payload/dist/config/orderable/index.js`).
  - The list view (`@payloadcms/ui` `OrderableTable`) only allows dragging when the list is sorted by `_order`. Otherwise it shows a toast: 'To reorder the rows you must first sort them by the "Order" column'.
- How the website orders these items today (`src/content/index.ts`):
  - `getPackages` (~line 266), `getTickets` (~292) and `getDayTrips` (~240) pass **no `sort`**.
  - `getActivities` (~205) sorts in code: `featuredOnEmiratePage` first, then `sortOrder`, then title.
  - `getDestinations` with a style (~368) uses the order of the Holiday Style's `destinations` relationship (`src/collections/HolidayStyles.ts` ~line 77, `hasMany`, **no `admin.isSortable`**). On live, each holiday style has its own list (cruises 9, premium 18, midrange 11, budget 9, easy-visa 6). The Destinations collection itself has no order.
- On the emirate pages (`src/templates/EmirateTemplate.tsx`):
  - packages are cut to the first 2 (~line 226);
  - tickets are cut to the first 3 (~line 240);
  - activities and day trips are combined and cut to 6 (~line 70).

  So the order also decides **which** items show there.

## Build
1. **Enable `orderable: true`** on `packages`, `tickets`, `activities` and `dayTrips`. Day trips aren't in Mark's screenshots, but they belong to the same group of UAE products, so keep them consistent.
   - Set `admin.defaultSort: '_order'` on each, so the list opens ready to drag.
   - Check what happens with the quick filters (`CollectionQuickFilters`, the Emirate and Style dropdowns) and the search box: can Mark still drag in a filtered list, and is the order saved correctly? Report the result.
2. **Migration** (`pnpm migrate:create`, name `phase_24_orderable_collections`):
   - add `_order` to the 4 collections and their `_v` tables (drafts are on). Use whatever columns and indexes Payload generates;
   - **fill `_order` for every existing row so the website order does not change on deploy.** Use the order each list shows on live today:
     - packages, tickets and day trips: the order the current queries return. Check the real default ordering of the postgres adapter; don't assume it;
     - activities: the current in-code order.

     Use Payload's fractional-indexing keys (`generateNKeysBetween` from the same module) so later drags work.
   - Check the SQL by hand: nothing may be dropped. Show up and down in the report.
3. **Website order follows the CMS order:** in `src/content/index.ts`, add `sort: '_order'` to `getPackages`, `getTickets` (both the list and the detail lookup can keep their filters) and `getDayTrips`.
   - For `getActivities`, replace the in-code sort with `sort: '_order'`.
   - **Keep the "Featured on emirate page" checkbox working as today:** on emirate pages, featured activities still come first, and within each group the CMS order applies. If that rule is also applied anywhere else today, keep it the same and say where in the report.
4. **Destinations** (ordered per holiday style):
   - add `admin.isSortable: true` to the `destinations` relationship in `HolidayStyles.ts`, so its chips can be dragged into order;
   - check in the admin that dragging works and that the style page (for example `/international-holidays/cruises`) follows the new order after publishing. No migration should be needed; confirm it.
   - Do **not** make the Destinations collection orderable. The website order comes from each Holiday Style, and a second order would confuse editors.
5. **The old `sortOrder` number on Activities:** leave the field and its data in place (don't drop or rename it). It's no longer used for ordering, so hide it in the admin (`admin.hidden: true`) and remove it from `defaultColumns`.
6. Revalidation: reordering must update the website without a redeploy. A drag saves the document, so the existing `afterChange` `revalidatePage` hooks should run. Confirm on dev that the list pages and emirate pages update after a drag.
7. Change nothing else.
8. Run `pnpm lint`, `pnpm typecheck`, `pnpm generate:types` and `pnpm build`. Then on dev:
   - drag a package to the top: `/uae-experiences/uae-packages` shows it first, and on an emirate page that includes it, it's among the 2 shown;
   - drag a ticket and an activity: the tickets list and the emirate pages follow;
   - in Holiday Styles → Cruises, drag a destination chip, publish: `/international-holidays/cruises` follows;
   - create a new package: it's added at the end of the list;
   - before any drag, every list shows the same order as on live today.
9. Write `reports/phase-24.md`, including short "how to reorder" steps for Mark. Commit, don't push.
