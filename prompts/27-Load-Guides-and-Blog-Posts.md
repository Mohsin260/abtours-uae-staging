# 27: Load the approved travel guides and blog posts into the CMS

## Request
Mark approved the 6 travel guides and 3 blog posts. His one revision (Guide 2, "Visiting mosques") is **already applied** in the source file.

**Source (approved, final):** `scripts/data/guides-blogs-approved.md`. Don't edit the wording.

## Source format
Each item starts with `@@ GUIDE n` or `@@ BLOG n`, followed by:
- guides: `title:`, `tag:`, `intro:`;
- blogs: `title:`, `category:`, `summary:`;
- then `body:`; everything after it, up to the next `@@`, is the body in Markdown.

The bodies use:
- `## ` headings;
- paragraphs;
- `- ` bullet lists;
- `**bold**`.

Check for any other syntax and handle it.

## What's on live now (verified)
- **Guides:** all 6 already exist, with these slugs:
  - `best-time-to-visit-the-uae`
  - `what-to-wear-in-the-uae`
  - `a-first-timers-dubai`
  - `abu-dhabi-with-children`
  - `three-days-in-the-mountains`
  - `easy-visa-trips-from-the-uae`

  Titles, tags and intros in the source match the existing ones; only the body is new.
- **Blog posts:** none exist (`/resources/blog` lists none, and `/resources/blog/old-dubai-and-the-creek` is a 404). All 3 are new.
- Collections:
  - `src/collections/Guides.ts` (slug `guides`): title, slug (from title), tag, coverImage, intro, body (richText), relatedItems, publishedDate, author.
  - `src/collections/BlogPosts.ts` (slug `blogPosts`): title, slug, category, coverImage, summary, body (richText), publishedDate, author.
  - Both have drafts enabled.

## Build
1. Write `scripts/load-guides-blogs.ts`, following the pattern of `scripts/fix-content-phase18.ts`: `getPayload`, refuse production without `--allow-production`, `_status: 'published'`.
2. Convert each Markdown body to Lexical with Payload's own converter (`convertMarkdownToLexical` + `editorConfigFactory` from `@payloadcms/richtext-lexical`), so that headings, lists and bold are kept. `src/seed/richText.ts` `paragraphsToLexical` only handles paragraphs, so don't use it for these.
3. **Guides:** find each by slug and update **only** `body` (plus `title`, `tag` and `intro` if they differ). Keep the existing coverImage, relatedItems, author, publishedDate and slug.
4. **Blog posts:** create each, or update it if the slug already exists (so the script is safe to run twice):
   - title, category, summary, body, `publishedDate` = today;
   - slug generated from the title as usual.
   - **coverImage:** check how the blog list and post templates (`src/templates/ResourcesTemplates.tsx`) look without an image. If they look broken, pick a suitable **existing** image from Media, e.g. a Dubai Creek or old Dubai image for post 1, a souk image for post 2 and an events or skyline image for post 3. Don't upload new images. List the images you chose in the report so Mark can change them in the CMS.
5. Add a one-time hook in `scripts/build-vercel.mjs`, like the others: `if (process.env.RUN_LOAD_GUIDES_BLOGS_ONCE === 'true')` runs `pnpm tsx scripts/load-guides-blogs.ts --allow-production`.
6. Make sure the pages refresh after the update: hooks call `revalidatePage`. Check that it doesn't crash when run from a script (outside Next). Follow what the phase 18 script did.

**Don't change:** any other collection, the templates (unless a missing-image fallback is really needed; ask first), or the FAQs, testimonials and legal pages (separate tasks).

## Checks
- Run `pnpm lint` and `pnpm typecheck`.
- Run the script against the **dev** DB (without `--allow-production`). Then on dev:
  - each guide page shows `##` as headings, bullets as lists, and bold text;
  - `/resources/travel-guides/what-to-wear-in-the-uae` contains "we will share the latest dress-code guidance ahead of your visit";
  - the 3 posts appear at `/resources/blog` and open.
- Run the script a second time and confirm there are no duplicates.
- Write `reports/phase-27.md` with the word count per item, the chosen cover images and screenshots. Commit, don't push.
