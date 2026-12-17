# Phase 24 review: drag-and-drop ordering

Commit reviewed: `0aad7b0`. **Verdict: approved, ready to push.** One correction to the "how to reorder" notes (below).

## Checked against prompt 24
| Item | Result |
|---|---|
| `orderable: true` and `defaultSort: '_order'` on packages, tickets, activities, dayTrips | OK |
| Destinations collection not orderable; `admin.isSortable: true` on `HolidayStyles.destinations` | OK |
| Activities `sortOrder` kept with its data, hidden, removed from `defaultColumns` | OK |
| `sort: '_order'` in `getPackages`, `getTickets`, `getDayTrips`, `getActivities` | OK. `getTicket` (detail) needs no order |
| Activities: featured first, then CMS order within each group (stable sort, `return 0`) | OK. Same rule as before, still the only place it's used |
| Migration only adds columns and indexes; nothing dropped | OK. Down drops only the new indexes and columns |
| Backfill uses Payload's own `generateNKeysBetween` (`payload/shared`, export verified) and copies to `version__order` | OK |
| Nothing else changed | OK. 10 files, all in scope |

## Reviewer checks
- **The backfill keeps today's live order.** Antigravity backfilled packages, tickets and day trips by newest first (`-createdAt`, the adapter default) and activities by featured, then `sortOrder`, then title. I compared the live API in exactly those orders with the live website lists:

  | Collection | Live API order matches live website order |
  |---|---|
  | Packages | Same (7) |
  | Day trips | Same (8) |
  | Tickets | Same (21) |
  | Activities | Same (24) |

  So nothing should move when this deploys.
- `pnpm lint` and `pnpm typecheck` pass.
- The `pnpm build` failure in the report is the dev database missing the phase 22 tables (`pages_eti`). That's a known, separate issue. On Vercel, `payload migrate` runs before the build.

## Correction for Mark's instructions
The report says a drag "saves automatically and updates the website right away (no Publish click needed)". That's true only for items **without unsaved draft changes**.
- Payload's reorder handler (`node_modules/payload/dist/config/orderable/index.js`, ~line 316) saves the new order **as a draft** when the item's latest version is a draft.
- In that case the new position only reaches the website after Mark clicks **Publish changes** on that item.

Tell Mark this.

## Not verified
- The admin drag on dev and the revalidation after a drag weren't tested, because the dev server wasn't running. Check on live after the push:
  - drag one package, then drag it back;
  - confirm the website follows.
