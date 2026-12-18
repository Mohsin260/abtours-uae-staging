# Phase 29 Report — Load Real Testimonials (with Consent) & Drag-and-Drop Ordering

## Summary
1. **Orderable Testimonials (`src/collections/Testimonials.ts`, `src/content/index.ts`):**
   - Enabled `orderable: true` and `defaultSort: '_order'` on `Testimonials`.
   - Added `sort: '_order'` to `getTestimonials()` in `src/content/index.ts`.
2. **Migration & Types (`src/migrations/20261218_070310_phase_29_orderable_testimonials.ts`, `src/migrations/index.ts`, `src/payload-types.ts`):**
   - Created migration adding `_order` to `testimonials`, `version__order` to `_testimonials_v`, and their indexes.
   - Backfilled existing rows in `up()` with `generateNKeysBetween(null, null, rows.length)` from `payload/shared` (ordered by `ORDER BY "created_at" DESC, "id" DESC`, matching the Postgres adapter default) and synced `_testimonials_v.version__order`.
   - Regenerated `src/payload-types.ts` via `pnpm generate:types`.
3. **Loader Script (`scripts/load-testimonials.ts`) & Deploy Hook (`scripts/build-vercel.mjs`):**
   - Parses `scripts/data/testimonials-approved.md` (or `--file <path>`), ignoring `#` comment lines and `Service:` / `Date:` fields.
   - Validates all blocks before any write (required `Quote`, `Name`, `Country or company`; rejects `Consent: yes` containing `[` in `Name` or `Country or company`).
   - Exits 0 with `"No consented testimonials yet, nothing changed"` when no block has `Consent: yes`.
   - When at least one block has `Consent: yes`: deletes seed placeholders matching `/^\[Testimonial \d+ from the CMS\.\]$/`, upserts `yes` blocks by `quote` (`consentGiven: true`, `_status: 'published'`), unpublishes any existing DB testimonial whose file consent is `no` (`_status: 'draft'`, `consentGiven: false`, `draft: true`), and writes `_order` keys with `generateNKeysBetween` so loaded testimonials appear first in file order ahead of any other existing testimonials.
   - Refuses production writes without `--allow-production` and supports `--dry-run`.
   - Added `RUN_LOAD_TESTIMONIALS_ONCE === 'true'` in `scripts/build-vercel.mjs`.

## Migration (`src/migrations/20261218_070310_phase_29_orderable_testimonials.ts`)

```ts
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
```

## Verification
- `pnpm generate:types`: passed (exit 0).
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-testimonials.ts` (committed file, all `pending`): printed `No consented testimonials yet, nothing changed` and exited 0 without touching the DB.
- `--file` validation test (`TESTIMONIAL 9` marked `Consent: yes` with `[Sender's name]`): exited 1 before any DB write with `Error: [TESTIMONIAL 9] Consent is "yes" but placeholder "[" is still present in Name ("[Sender's name]") or Country or company ("Emerald").`.
- `--file` 3-`yes` dry-run on dev DB (`PLAYWRIGHT_NO_PUSH=1`): failed on `payload.find` with `column testimonials._order does not exist` because the dev DB uses dev-push mode (`pnpm payload migrate` fails on `20261121_074209_initial` where `enum_users_role` already exists) and `pnpm dev` has not pushed the Phase 22–29 schema changes yet. Once `pnpm dev` pushes `_order` onto `testimonials`, re-run the `--file` tests (3 `yes`, idempotency, `no` unpublish, and admin drag-and-drop).

---

## 29-fix
1. **Unpublish main document (`scripts/load-testimonials.ts`):**
   - In the `Consent: no` branch, removed `draft: true` and `consentGiven: false` from `payload.update`, calling `payload.update({ collection: 'testimonials', id: existing.id, data: { _status: 'draft' }, overrideAccess: true })` so the main `testimonials` row is set to `draft` (removing it from `getTestimonials()` on the website) without failing `consentGiven` validation.
2. **Skip drafts in `_order` re-keying (`scripts/load-testimonials.ts`):**
   - Filtered `otherPublishedDocs` to exclude `deletedIds`, `loadedIdSet`, `unpublishedIds`, and `doc._status === 'draft'`, so only loaded testimonials and other published testimonials are re-keyed with `generateNKeysBetween` (without `draft: true`). Drafts are left untouched.
3. **Verification:**
   - `pnpm lint`: passed (exit 0).
   - `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
   - `--file` 3-`yes` dry-run on dev DB (`PLAYWRIGHT_NO_PUSH=1`): still returns `column testimonials._order does not exist` because `_order` has not yet been pushed to the dev DB.
