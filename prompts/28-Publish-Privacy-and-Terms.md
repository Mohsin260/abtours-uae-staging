# 28: Publish the Privacy Policy and Terms & Conditions

## Request
Mark approved both drafts. He asked for 2 changes:
- the brand standardised to **"AB.TOURS UAE (operating under ABT Travel and Tourism LLC)"** — **already applied** in the source;
- "[date of publishing]" filled in when the pages go live — the script does this (see below).

**Source (approved, final):** `scripts/data/legal-approved.md`. Don't change the wording, apart from the date placeholder.

It has 2 parts:
- `@@ PRIVACY` and `@@ TERMS`;
- each with `title:`, `lead:`, then `body:` (Markdown: `## ` headings, paragraphs, `- ` bullets, `**bold**`).
- Note: in "Who we are" (Privacy) and "Contact us" (Terms), the address lines are consecutive lines. Keep them as separate lines (line breaks), not merged into one sentence.

## What's on live now (verified)
- `/privacy-policy` and `/terms` both return 200, but only show the seed placeholder text ("[Privacy policy content from the CMS — …]").
- The seed (`src/seed/pages.ts` ~line 835) creates them as `pages` docs, slugs `privacy-policy` and `terms`, with layout `[plainHero, richText]`.
- `src/templates/ContactAndLegalTemplates.tsx` also has `PrivacyPolicyTemplate` / `TermsTemplate` with the same placeholder text. First confirm which one live actually renders (the CMS page, or the template fallback).

## Build
1. Write `scripts/load-legal-pages.ts` in the same style as `scripts/load-guides-blogs.ts` (phase 27): `getPayload`, refuse production without `--allow-production`, publish.
2. For each page, find the `pages` doc by slug and update:
   - the `plainHero` block `lead` → the source `lead:`;
   - **keep the hero title as it is now**: "Privacy Policy" and "Terms & Conditions" (it matches the footer link);
   - the `richText` block `body` → the source body converted with `convertMarkdownToLexical` (as in phase 27).
   - If the doc doesn't exist, create it with the same layout as the seed.
   - Running the script twice must not create duplicates.
3. **Date:** replace `[date of publishing]` with the date the script runs, in Dubai time (`Asia/Dubai`), formatted like `17 December 2026`. So "Last updated: 17 December 2026".
4. If live turns out to render the TSX template rather than the CMS page, make the template read the CMS page (don't hard-code the legal text in TSX). Also change the placeholder lead text in the template and seed to "AB.TOURS UAE" so the fallbacks match.
5. Optional, nice to have: make "Privacy Policy" in Terms section 17 a link to `/privacy-policy`.
6. Add the one-time hook in `scripts/build-vercel.mjs`: `RUN_LOAD_LEGAL_ONCE === 'true'` runs `pnpm tsx scripts/load-legal-pages.ts --allow-production`.

**Don't change:** the footer, the other pages, or anything from phase 27.

## Important: avoid the hang
Running scripts locally with `getPayload` against the dev DB starts Payload's dev schema **push** (`push: true` when not in production, `src/payload.config.ts` ~line 151). The dev DB is behind (phase 22+ tables missing), so push can stop and wait for an interactive answer, and the script then hangs forever. That's why `scripts/tmp-list-media.ts` hung in phase 27.
- Run scripts with `PLAYWRIGHT_NO_PUSH=1` (this turns push off), **or** bring the dev DB up to date with `pnpm payload migrate` first.
- Never point at production without `--allow-production`.
- Delete `scripts/tmp-list-media.ts` when done; it shouldn't be committed.

## Checks
- Run `pnpm lint` and `pnpm typecheck`.
- Run the script on the dev DB, then open `/privacy-policy` and `/terms`:
  - headings, bullets and bold show correctly;
  - "Last updated:" shows today's date;
  - the first paragraph says "AB.TOURS UAE (operating under ABT Travel and Tourism LLC)";
  - no "AB Tours UAE" is left in either page;
  - the address shows on separate lines.
- Run it twice and confirm there are no duplicates.
- Write `reports/phase-28.md`. Commit, don't push.

## Addendum after phase 27 (from the review)
- `RichTextBody` (phase 27) already renders the `richText` page block with headings, lists and bold. **Use it; don't build another renderer.**
- Verified: `convertMarkdownToLexical` joins consecutive lines into one paragraph. So the address in "Who we are" (Privacy, 5 lines) and "Contact us" (Terms, 2 lines) comes out as one run-on line.
  - Before converting, turn those lines into hard line breaks: for example, end each line except the last with a backslash (`\`), or two trailing spaces.
  - Check that the result contains `linebreak` nodes, which `RichTextBody` renders as `<br>`. If the converter doesn't support that, split them as you see fit, but the rendered page must show each line on its own row.
- `scripts/data/legal-approved.md` is committed (in the phase 27 review commit). Make sure your script reads it from there.
