# 29: Load the real testimonials (with consent) and make them drag-and-drop sortable

## Request
Replace the 6 placeholder testimonials on `/about/testimonials` with Mark's real client testimonials. Only testimonials whose client has given **consent** may be published. Mark should be able to reorder them by drag and drop in the CMS, the same as Packages, Tickets, Day Trips and Activities (phase 24).

**Source:** `scripts/data/testimonials-approved.md` (already committed by Claude). **Don't change the wording.** Claude will update the `Consent:` and `Name:` lines when Mark replies, so the script must work from the file as it stands, with no code changes.

Format of the file:
- Lines starting with `#` are comments; ignore them.
- Each testimonial starts with `@@ TESTIMONIAL n`, followed by one-line fields: `Consent:` (`yes` / `pending` / `no`), `Name:`, `Country or company:`, `Service:`, `Date:`, `Quote:`.
- `Service` and `Date` are for reference only. Don't load them.
- At the moment every block is `Consent: pending`, and 3 names are still `[placeholders]`.

## What's on live now (verified)
- `/about/testimonials` returns 200 and shows 6 seed placeholders: quote `[Testimonial N from the CMS.]`, name `[Name]`, company `[Country or company]`.
  - They come from `src/seed/index.ts` ~line 651 (data in `src/content/static/testimonials.ts`). They are published, with `consentGiven: true`.
- `getTestimonials()` (`src/content/index.ts` ~585) returns all published testimonials with **no `sort`**.
- The page is rendered by `TestimonialsTemplate` (`src/templates/AboutTemplates.tsx` ~175) and by the `testimonialsGrid` block (`src/components/GeneralBlockRenderer.tsx` ~647). Both show `“quote”` and `name, countryOrCompany`.
- `src/collections/Testimonials.ts`:
  - fields: `quote` (textarea), `name`, `countryOrCompany`, optional `relatedItem`, `consentGiven` (validation: must be true), hidden `market`;
  - drafts are on.

## Build
1. **Drag-and-drop sorting.**
   - Add `orderable: true` to `Testimonials`, exactly like `Packages` / `Tickets` in phase 24.
   - Create the migration the same way as `src/migrations/20261217_103316_phase_24_orderable_collections.ts`:
     - add `_order` to `testimonials` and `version__order` to `_testimonials_v`, plus both indexes;
     - backfill the existing rows with `generateNKeysBetween`;
     - write a working `down`.
   - Register it in `src/migrations/index.ts` and regenerate `payload-types.ts`.
   - In `getTestimonials()` add `sort: '_order'`, the same as the other orderable queries in that file.
2. **Loader `scripts/load-testimonials.ts`.** Same style as `scripts/load-legal-pages.ts`: `getPayload`, and refuse production without `--allow-production`.
   - Parse the file. Validate every block before writing anything:
     - Quote, Name and Country or company must be present.
     - A `Consent: yes` block with `[` in Name or Country or company is an **error**: stop with a clear message, and write nothing.
   - **If no block is `yes`:** log "No consented testimonials yet, nothing changed", and exit 0 **without touching the DB**. The placeholders stay, so the page is never left empty.
   - **If at least one block is `yes`:**
     - Delete the seed placeholders. Match only quotes that fit exactly `^\[Testimonial \d+ from the CMS\.\]$`, and never delete anything else.
     - Upsert each `yes` block, matched by `quote`: set `name`, `countryOrCompany`, `consentGiven: true` and `_status: 'published'`.
     - Set the order to match the file. After the upserts, put the loaded testimonials first, in file order, by writing `_order` keys with `generateNKeysBetween`. Leave any other existing testimonial (for example one Mark added himself) after them, in its current order.
     - If a testimonial already in the DB is now `no` in the file, **unpublish** it (set to draft). Don't delete it.
   - Log a summary: loaded, skipped (pending or no), unpublished, and placeholders deleted.
   - Running it twice must not create duplicates.
3. **One-time hook** in `scripts/build-vercel.mjs`: `RUN_LOAD_TESTIMONIALS_ONCE === 'true'` runs `pnpm tsx scripts/load-testimonials.ts --allow-production`. Place it after the legal hook, in the same pattern.

**Don't change:** how the quotes look on the page, the seed, `src/content/static/testimonials.ts`, the phase 27 and 28 scripts, or any other collection.

## Important: avoid the hang
Running scripts locally with `getPayload` against the dev DB starts Payload's dev schema push. The dev DB is behind, so the push waits for an interactive answer and the script hangs.
- Run with `PLAYWRIGHT_NO_PUSH=1`. Then apply your new migration on the dev DB in a way that works: if `pnpm payload migrate` fails on the old enum error, say so in the report and test the loader logic as far as possible.
- Never point at production without `--allow-production`.

## Checks
- Run `pnpm lint` and `pnpm typecheck`.
- Run the loader on the file **as committed** (all pending): it prints "No consented testimonials yet" and the DB is unchanged.
- Test with a **temporary copy** of the file, passed through an optional `--file <path>` argument. Don't edit the committed file.
  - Mark 3 blocks `yes` and run: the placeholders are gone, the 3 show on `/about/testimonials` in file order, and a second run creates no duplicates.
  - Mark one block `yes` that still has `[Sender's name]`: the script stops with an error and writes nothing.
  - Set one loaded block to `no` and run: it disappears from the page, and it is still in the CMS as a draft.
  - In the CMS, drag one testimonial to a new place: the page order follows.
- Write `reports/phase-29.md`. Commit, don't push.
