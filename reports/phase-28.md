# Phase 28 Report — Publish Privacy Policy & Terms & Conditions

## Summary
1. Confirmed `/privacy-policy` and `/terms` are rendered via the CMS `pages` collection (`[plainHero, richText]`) and `GeneralBlockRenderer` (which now uses `RichTextBody` from Phase 27-fix), while `PrivacyPolicyTemplate` and `TermsTemplate` in `src/templates/ContactAndLegalTemplates.tsx` are unused fallbacks.
2. Created `scripts/load-legal-pages.ts`:
   - Parses `@@ PRIVACY` and `@@ TERMS` from `scripts/data/legal-approved.md` without altering approved wording.
   - Formats today's date in `Asia/Dubai` (`17 December 2026`) and replaces `[date of publishing]`.
   - Converts consecutive address lines (`Who we are` in Privacy, `19. Contact us` in Terms) into Markdown hard line breaks (`  \n`) before calling `convertMarkdownToLexical` + `editorConfigFactory.default`, and asserts `countLineBreaks(lexicalBody) > 0` so `<br />` line breaks are guaranteed.
   - Makes `"Privacy Policy"` in Terms section 17 a link to `/privacy-policy`.
   - Finds each `pages` doc by slug (`privacy-policy`, `terms`), updates `plainHero.lead` (keeping `"Privacy Policy"` / `"Terms & Conditions"` titles) and `richText.body`, and publishes (`_status: 'published'`), or creates the doc if missing. Safe to run twice (no duplicates).
   - Refuses production writes unless `--allow-production` is passed (and supports `--dry-run`).
3. Added `RUN_LOAD_LEGAL_ONCE === 'true'` in `scripts/build-vercel.mjs`.

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- **Dev DB run (blocked by pending Phase 22 schema on dev):**
  - `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-legal-pages.ts` failed with `relation "pages_eti" does not exist` because the dev DB does not yet have Phase 22's `pages_eti` table.
  - `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm payload migrate` failed on `20261121_074209_initial` (`enum_users_role` already exists) because the dev DB uses dev push mode rather than migration history.
  - Running `pnpm tsx scripts/load-legal-pages.ts` with push enabled stopped at the interactive Drizzle prompt (`Is enum_pages_eti_button_link_type enum created or renamed from another enum?`), so it was cancelled.
  - Once `pnpm dev` is started and the Phase 22–24 schema changes are pushed to the dev DB, run `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-legal-pages.ts` twice on dev and check `/privacy-policy` and `/terms`.
