# 29-fix: Unpublishing a testimonial must actually take it off the website

Apply only this fix. Don't change anything else from phase 29.

## The bug (verified in Payload's code)
In `scripts/load-testimonials.ts` (~line 215), a testimonial marked `Consent: no` is "unpublished" with:
`payload.update({ draft: true, data: { consentGiven: false, _status: 'draft' } })`.

When `draft: true` is passed, Payload only saves a new **draft version**. It does **not** update the main document:
- see `node_modules/payload/dist/collections/operations/utilities/update.js`, line 41 (`isSavingDraft`) and line 321 (`if (!isSavingDraft) { …db.updateOne… }`);
- the main document stays `_status: 'published'`;
- `getTestimonials()` reads the main document, so the testimonial **stays on the live page**.

## Fix
1. In the `Consent: no` branch, unpublish the same way the admin "Unpublish" button does:
   `payload.update({ collection: 'testimonials', id, data: { _status: 'draft' }, overrideAccess: true })`
   - **Without** `draft: true`.
   - **Don't** set `consentGiven: false`. Without `draft: true`, validation runs, and the field's validation only accepts `true`, so the update would fail. Leave `consentGiven` as it is.
2. In the `_order` loop (~line 250), don't re-key docs whose main status is `draft`. Re-key only the loaded docs plus the other **published** docs. Leave drafts as they are; they aren't shown on the website anyway.

## Check
- `pnpm lint`, `pnpm typecheck`.
- If the dev DB has the `_order` column by now, run the `--file` tests from prompt 29 (3 yes → shown in order, run twice → no duplicates, one set to `no` → gone from `/about/testimonials` and a draft in the CMS). If not, say so in the report.
- Add a "29-fix" section to `reports/phase-29.md`. Commit, don't push.
