import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'
import { generateNKeysBetween } from 'payload/shared'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "testimonials" ADD COLUMN "_order" varchar;
  ALTER TABLE "_testimonials_v" ADD COLUMN "version__order" varchar;
  CREATE INDEX "testimonials__order_idx" ON "testimonials" USING btree ("_order");
  CREATE INDEX "_testimonials_v_version_version__order_idx" ON "_testimonials_v" USING btree ("version__order");`)

  const res = await db.execute(
    sql.raw(`SELECT "id" FROM "testimonials" ORDER BY "created_at" DESC, "id" DESC`),
  )
  const rows = (res.rows || []) as Array<{ id: number | string }>
  if (rows.length > 0) {
    const keys = generateNKeysBetween(null, null, rows.length)
    for (let i = 0; i < rows.length; i++) {
      const idVal = Number(rows[i].id)
      const keyVal = keys[i]
      await db.execute(
        sql.raw(`UPDATE "testimonials" SET "_order" = '${keyVal}' WHERE "id" = ${idVal}`),
      )
    }
    await db.execute(
      sql.raw(
        `UPDATE "_testimonials_v" v SET "version__order" = t."_order" FROM "testimonials" t WHERE v."parent_id" = t."id"`,
      ),
    )
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "testimonials__order_idx";
  DROP INDEX "_testimonials_v_version_version__order_idx";
  ALTER TABLE "testimonials" DROP COLUMN "_order";
  ALTER TABLE "_testimonials_v" DROP COLUMN "version__order";`)
}
