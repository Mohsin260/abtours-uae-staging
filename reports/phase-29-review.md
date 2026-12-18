# Phase 29 review (Claude, 18 Dec 2026)

Commit reviewed: `34ecbd4`. Verdict: **needs one small fix** (`prompts/29-fix.md`), then OK to push.

## Checked and correct
- `Testimonials.ts`: `orderable: true` + `defaultSort: '_order'`, same as the 4 collections in phase 24.
- Migration `20261218_070310_phase_29_orderable_testimonials`:
  - same SQL and backfill pattern as the phase 24 migration that already ran on live;
  - registered in `migrations/index.ts`;
  - `down` drops the indexes and columns.
- `payload-types.ts`: `_order` added to `Testimonial` (the diff header names `Partner`, but the line is inside `interface Testimonial`).
- `getTestimonials()`: `sort: '_order'`.
- The script can set `_order` itself: Payload's orderable hook only fills it in when it is empty, and `readOnly` applies only to the admin screen.
- Build hook `RUN_LOAD_TESTIMONIALS_ONCE`: placed after the legal hook, same pattern.
- Loader:
  - validates the whole file before any DB call;
  - exits early, before `getPayload`, when nothing has consent;
  - placeholder delete uses the exact regex;
  - upsert by quote; loaded testimonials ordered first, in file order;
  - production guard present.

## Verified by Claude
- `pnpm lint` passes; `pnpm typecheck` passes.
- Committed file (all pending) → "No consented testimonials yet, nothing changed", exit 0, no DB touched.
- All blocks set to `yes` in a scratch copy → stops at TESTIMONIAL 2 (`[Guest's first name]`) before any write.
- The committed data file is unchanged.

## Issue (fix in 29-fix)
1. **The `Consent: no` unpublish does nothing on live.**
   - It calls `payload.update` with `draft: true`. In Payload 3.94 that only creates a draft version and skips the main-document update (`update.js` lines 41 and 321), so the testimonial stays published.
   - Fix: update `_status: 'draft'` without `draft: true`, and leave `consentGiven` alone (its validation only accepts `true`).
2. Minor: the reorder loop updates draft docs with `draft: true`, which has the same effect (the main `_order` isn't changed). Skip drafts.

## Not verifiable yet
The DB-writing paths (create, delete placeholders, reorder, drag and drop) could not run, because the dev DB doesn't have the `_order` column (dev push is off; `payload migrate` fails on the old enum). They will be checked on live after the deploy with `RUN_LOAD_TESTIMONIALS_ONCE`, once Mark has given consent.

## Deploy notes
- Pushing phase 29 without the env var is safe:
  - the migration adds `_order` and backfills the 6 placeholders;
  - the page looks the same.
- Later: Claude updates `Consent:`/`Name:` in `scripts/data/testimonials-approved.md`. Then set `RUN_LOAD_TESTIMONIALS_ONCE=true`, redeploy, and delete the var.

## 29-fix review (commit `35124cf`)
- The `Consent: no` branch now updates `_status: 'draft'` without `draft: true` and leaves `consentGiven` alone, so the main document is unpublished and leaves the page.
- The reorder loop now re-keys only the loaded testimonials and other published ones. Drafts and just-unpublished testimonials are skipped. No `draft: true` is left in the script.
- Re-verified by Claude: lint passes; typecheck passes; all-pending → "nothing changed"; placeholder name with `yes` → stops at TESTIMONIAL 2.
- **Approved. Phase 29 is OK to push.** The database paths will be checked on live after the `RUN_LOAD_TESTIMONIALS_ONCE` deploy.
