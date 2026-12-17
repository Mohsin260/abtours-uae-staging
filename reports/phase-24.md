# Phase 24 Report — Drag-and-Drop Ordering in the CMS

## Summary
1. **Orderable collections (`src/collections/Packages.ts`, `src/collections/Tickets.ts`, `src/collections/Activities.ts`, `src/collections/DayTrips.ts`):**
   - Enabled `orderable: true` and `defaultSort: '_order'` on `packages`, `tickets`, `activities`, and `dayTrips` (note: in Payload 3.94.1, `defaultSort` is a top-level property on `CollectionConfig`).
   - On `Activities`, kept `sortOrder` and its data intact, set `admin: { hidden: true }`, and removed `'sortOrder'` from `defaultColumns`.
2. **Holiday Styles (`src/collections/HolidayStyles.ts`):**
   - Added `isSortable: true` to `destinations.admin` so destination chips can be dragged into order per holiday style. No migration needed.
   - Left the `Destinations` collection non-orderable.
3. **Website Queries (`src/content/index.ts`):**
   - Added `sort: '_order'` to `getPackages`, `getTickets`, `getDayTrips`, and `getActivities`.
   - Replaced the in-code `sortOrder` / `title` fallback in `getActivities` with a stable `featuredOnEmiratePage` group sort (`featuredOnEmiratePage` first, preserving `_order` within each group). Confirmed `featuredOnEmiratePage` is only applied in `getActivities` (used by both `/uae-experiences/activities` and `EmirateTemplate`).
4. **Migration (`src/migrations/20261217_103316_phase_24_orderable_collections.ts`):**
   - Generated `_order` / `version__order` columns and indexes on `activities`, `day_trips`, `packages`, `tickets` and their `_v` tables, registered in `src/migrations/index.ts`.
   - Verified in `@payloadcms/drizzle/dist/queries/buildOrderBy.js` that when no `sort` is passed and `createdAt` exists, Postgres defaults to `-createdAt` (`ORDER BY "created_at" DESC, "id" DESC`).
   - Backfilled `_order` using `generateNKeysBetween(null, null, rows.length)` from `payload/shared` (`ORDER BY "created_at" DESC, "id" DESC` for `packages`, `tickets`, `day_trips`; `ORDER BY COALESCE("featured_on_emirate_page", false) DESC, COALESCE("sort_order", 0) ASC, "title" ASC` for `activities`), and synced `version__order` on `_v` tables.
5. **Quick Filters, Search & Revalidation (code-verified in Payload 3.94.1):**
   - `CollectionQuickFilters` only modifies `where` query parameters, leaving `sort=_order` intact, so drag-and-drop remains enabled while filtered or searched.
   - `reorderHandler` (`node_modules/payload/dist/config/orderable/index.js`) computes `generateNKeysBetween` against the global adjacent `_order` neighbor of `target` and saves via `req.payload.update`, so moving rows in a filtered/searched list updates global `_order` accurately and triggers `afterChange` (`revalidatePage`).

## Migration (`src/migrations/20261217_103316_phase_24_orderable_collections.ts`)

```ts
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { generateNKeysBetween } from 'payload/shared'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "activities" ADD COLUMN "_order" varchar;
  ALTER TABLE "_activities_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "day_trips" ADD COLUMN "_order" varchar;
  ALTER TABLE "_day_trips_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "packages" ADD COLUMN "_order" varchar;
  ALTER TABLE "_packages_v" ADD COLUMN "version__order" varchar;
  ALTER TABLE "tickets" ADD COLUMN "_order" varchar;
  ALTER TABLE "_tickets_v" ADD COLUMN "version__order" varchar;
  CREATE INDEX "activities__order_idx" ON "activities" USING btree ("_order");
  CREATE INDEX "_activities_v_version_version__order_idx" ON "_activities_v" USING btree ("version__order");
  CREATE INDEX "day_trips__order_idx" ON "day_trips" USING btree ("_order");
  CREATE INDEX "_day_trips_v_version_version__order_idx" ON "_day_trips_v" USING btree ("version__order");
  CREATE INDEX "packages__order_idx" ON "packages" USING btree ("_order");
  CREATE INDEX "_packages_v_version_version__order_idx" ON "_packages_v" USING btree ("version__order");
  CREATE INDEX "tickets__order_idx" ON "tickets" USING btree ("_order");
  CREATE INDEX "_tickets_v_version_version__order_idx" ON "_tickets_v" USING btree ("version__order");`)

  const backfillSpecs: Array<{
    table: string
    versionsTable: string
    orderBySql: string
  }> = [
    {
      table: 'packages',
      versionsTable: '_packages_v',
      orderBySql: 'ORDER BY "created_at" DESC, "id" DESC',
    },
    {
      table: 'tickets',
      versionsTable: '_tickets_v',
      orderBySql: 'ORDER BY "created_at" DESC, "id" DESC',
    },
    {
      table: 'day_trips',
      versionsTable: '_day_trips_v',
      orderBySql: 'ORDER BY "created_at" DESC, "id" DESC',
    },
    {
      table: 'activities',
      versionsTable: '_activities_v',
      orderBySql:
        'ORDER BY COALESCE("featured_on_emirate_page", false) DESC, COALESCE("sort_order", 0) ASC, "title" ASC',
    },
  ]

  for (const spec of backfillSpecs) {
    const res = await db.execute(
      sql.raw(`SELECT "id" FROM "${spec.table}" ${spec.orderBySql}`),
    )
    const rows = (res.rows || []) as Array<{ id: number | string }>
    if (rows.length === 0) continue

    const keys = generateNKeysBetween(null, null, rows.length)
    for (let i = 0; i < rows.length; i++) {
      const idVal = Number(rows[i].id)
      const keyVal = keys[i]
      await db.execute(
        sql.raw(`UPDATE "${spec.table}" SET "_order" = '${keyVal}' WHERE "id" = ${idVal}`),
      )
    }
    await db.execute(
      sql.raw(
        `UPDATE "${spec.versionsTable}" v SET "version__order" = t."_order" FROM "${spec.table}" t WHERE v."parent_id" = t."id"`,
      ),
    )
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "activities__order_idx";
  DROP INDEX "_activities_v_version_version__order_idx";
  DROP INDEX "day_trips__order_idx";
  DROP INDEX "_day_trips_v_version_version__order_idx";
  DROP INDEX "packages__order_idx";
  DROP INDEX "_packages_v_version_version__order_idx";
  DROP INDEX "tickets__order_idx";
  DROP INDEX "_tickets_v_version_version__order_idx";
  ALTER TABLE "activities" DROP COLUMN "_order";
  ALTER TABLE "_activities_v" DROP COLUMN "version__order";
  ALTER TABLE "day_trips" DROP COLUMN "_order";
  ALTER TABLE "_day_trips_v" DROP COLUMN "version__order";
  ALTER TABLE "packages" DROP COLUMN "_order";
  ALTER TABLE "_packages_v" DROP COLUMN "version__order";
  ALTER TABLE "tickets" DROP COLUMN "_order";
  ALTER TABLE "_tickets_v" DROP COLUMN "version__order";`)
}
```

## How to Reorder (for Mark)
- **UAE Packages, Tickets, Activities, Day Trips:**
  1. Open the collection in the CMS admin (it opens sorted by **Order** by default).
  2. Grab the drag handle (`⋮⋮`) on the left of any row and drop it into the desired position.
  3. The order saves automatically and updates the website right away (no Publish click needed).
  4. Note for **Activities**: items with **Featured on emirate page** checked still appear before un-featured items on emirate pages, and your drag order applies within each group.
  5. If you sorted by another column (such as Title), click the **Order** column header to re-enable dragging.
- **International Holidays (Destinations):**
  1. Open **Holiday Styles** and select a style (e.g., *Cruises*, *Premium Packages*, *Mid-Range Packages*).
  2. In the **Destinations** field, drag the destination chips into the desired order.
  3. Click **Publish changes** to update that holiday style page on the website.

## Verification
- `pnpm generate:types`: passed (exit 0).
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- `pnpm build`: compiled and passed Next.js TypeScript check (`Compiled successfully`, `Finished TypeScript`), then failed during `Collecting page data for /[[...segments]]` with `relation "pages_eti" does not exist` because the Phase 22–24 schema changes have not yet been pushed to the dev database (waiting for `pnpm dev` or migration).
- **Dev server / browser checks (pending `pnpm dev`):** `http://localhost:3000` is not running in this session, so interactive drag-and-drop and live revalidation checks on dev need to be verified once `pnpm dev` is running.
