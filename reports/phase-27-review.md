# Phase 27 review: load guides and blog posts

Commit reviewed: `90f92ae`. **Verdict: don't push yet. Needs `prompts/27-fix.md`.**

## What's good
- `scripts/load-guides-blogs.ts`:
  - reads the approved source;
  - converts Markdown with Payload's `convertMarkdownToLexical`;
  - updates the 6 guides by slug, keeping their cover, related items, author and date;
  - creates or updates the 3 blog posts by slug; a second run made no duplicates (per the report).
- Cover images are looked up by **filename** at run time, not by dev IDs, so the script is safe across databases.
- Has a production guard and the `RUN_LOAD_GUIDES_BLOGS_ONCE` hook, following the pattern of the earlier one-time scripts.
- `tmp-list-media.ts` was removed. Lint and typecheck pass (I re-ran both).

## Problems found
1. **Website flattens the formatting (blocking).**
   - `mapGuide` / `mapBlogPost` (`src/content/cmsMappers.ts` ~455, ~474) use `lexicalToParagraphs`, which joins each top-level node's text.
   - On the website this means:
     - every `##` heading shows as a plain paragraph;
     - **a whole bullet list collapses into one run-on paragraph** (the items are glued together with no spaces);
     - bold is lost.
   - The guides have 113 bullet lines, so most guides would look broken. Antigravity noted this but didn't fix it, because the prompt said not to change templates.
2. **The same problem affects phase 28 (legal pages), and it's worse there.**
   - The page `richText` block (`GeneralBlockRenderer.tsx` ~89 `extractPlainParagraphs`) only reads direct text children. List items have no direct text, so **bullet items disappear completely**.
   - Privacy and Terms both use bullet lists.
3. **Blog 1 cover image isn't on live.**
   - `Gemini_Generated_Dubai_Creek_Image.jpg` returns 404 on live (it exists only in dev), so on live post 1 would get the generic placeholder.
   - `Dubai Creek Dhow Cruise.jpg` exists on live (200) and suits "Old Dubai and the Creek".
   - The other two covers exist on live (both 200).

Fix prompt: `prompts/27-fix.md`.

## Fix review (commit `1f3fc39`): approved
- New `src/components/RichTextBody.tsx` renders paragraphs, h2/h3, bulleted and numbered lists, bold, italic, line breaks and links, with a `.prose` style block in `base.css` (serif headings, styled lists, navy bold, underlined links).
- Used on guide pages, blog posts and the CMS `richText` page block. Keeps a fallback to the plain paragraphs for content without Lexical.
- Blog 1 cover now falls back to `Dubai Creek Dhow Cruise.jpg` (exists on live).

**My test:** I converted the approved Markdown with Payload's own `convertMarkdownToLexical` and rendered it with `RichTextBody`, without a database:

| Item | Headings | Lists | List items | Bold | Empty paragraphs |
|---|---|---|---|---|---|
| Guide 1 | 7 | 3 | 12 | 8 | 0 |
| Guide 2 | 10 | 4 | 17 | 3 | 0 |
| Privacy | 12 | 4 | 21 | 5 | 0 |

- Bullet items stay separate, with bold lead-ins.
- Guide 2 contains Mark's revised mosque sentence.
- Lint and typecheck pass.

**Fixed by reviewer:** `scripts/data/guides-blogs-approved.md` (the file the script reads) was **not committed**. On Vercel the script would have crashed and failed the deploy. I committed `scripts/data/` with this review.

**For phase 28:** in Markdown, consecutive lines merge, so the address blocks in Privacy ("Who we are") and Terms ("Contact us") render as one run-on line. No guide or blog has this. Added to prompt 28.

**Verdict: ready to push.** Set `RUN_LOAD_GUIDES_BLOGS_ONCE=true` in Vercel for the deploy, then delete it.
