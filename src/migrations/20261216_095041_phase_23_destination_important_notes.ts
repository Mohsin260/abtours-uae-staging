import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "destinations" ADD COLUMN "important_notes" varchar;
  ALTER TABLE "_destinations_v" ADD COLUMN "version_important_notes" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "destinations" DROP COLUMN "important_notes";
  ALTER TABLE "_destinations_v" DROP COLUMN "version_important_notes";`)
}
