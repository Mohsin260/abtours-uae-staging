import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "emirates" ADD COLUMN "section_controls_good_to_know_heading" varchar;
  ALTER TABLE "_emirates_v" ADD COLUMN "version_section_controls_good_to_know_heading" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "emirates" DROP COLUMN "section_controls_good_to_know_heading";
  ALTER TABLE "_emirates_v" DROP COLUMN "version_section_controls_good_to_know_heading";`)
}
