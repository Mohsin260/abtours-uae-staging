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
