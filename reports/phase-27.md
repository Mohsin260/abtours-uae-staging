# Phase 27 Report — Load Approved Travel Guides and Blog Posts

## Summary
1. Created `scripts/load-guides-blogs.ts`:
   - Parses `scripts/data/guides-blogs-approved.md` (`@@ GUIDE n` and `@@ BLOG n` sections). Verified all 9 bodies contain only `##` headings, `-` bullet lists, `**bold**`, and paragraphs.
   - Converts each Markdown body to Lexical JSON via `convertMarkdownToLexical` and `editorConfigFactory.default({ config: payload.config })` from `@payloadcms/richtext-lexical`.
   - Refuses production writes unless `--allow-production` is passed (and supports `--dry-run`).
   - Updates the 6 existing guides (`best-time-to-visit-the-uae`, `what-to-wear-in-the-uae`, `a-first-timers-dubai`, `abu-dhabi-with-children`, `three-days-in-the-mountains`, `easy-visa-trips-from-the-uae`) with `body` (plus `title`, `tag`, `intro` if changed) and `_status: 'published'`, preserving `coverImage`, `relatedItems`, `author`, `publishedDate`, and `slug`.
   - Creates or updates the 3 blog posts (`old-dubai-and-the-creek`, `inside-dubais-spice-and-gold-souks`, `planning-corporate-events-in-the-uae`) by slug with `title`, `category`, `summary`, `body`, `publishedDate`, `coverImage`, and `_status: 'published'`.
2. Added the one-time deploy hook `RUN_LOAD_GUIDES_BLOGS_ONCE === 'true'` in `scripts/build-vercel.mjs`.
3. Confirmed `src/hooks/revalidatePage.ts` safely catches `revalidatePath` errors when run outside a Next.js request context.

## Items & Word Counts

| Item | Slug | Word Count | Action (Run 1) | Chosen Cover Image (Blogs) |
|---|---|---|---|---|
| Guide 1: Best time to visit the UAE | `best-time-to-visit-the-uae` | 674 | Updated | Preserved existing |
| Guide 2: What to wear in the UAE | `what-to-wear-in-the-uae` | 642 | Updated | Preserved existing |
| Guide 3: A first-timer’s Dubai | `a-first-timers-dubai` | 656 | Updated | Preserved existing |
| Guide 4: Abu Dhabi with children | `abu-dhabi-with-children` | 627 | Updated | Preserved existing |
| Guide 5: Three days in the mountains | `three-days-in-the-mountains` | 651 | Updated | Preserved existing |
| Guide 6: Easy-visa trips from the UAE | `easy-visa-trips-from-the-uae` | 618 | Updated | Preserved existing |
| Blog 1: Old Dubai and the Creek | `old-dubai-and-the-creek` | 444 | Updated | `Gemini_Generated_Dubai_Creek_Image.jpg` (existing Media) |
| Blog 2: Inside Dubai’s spice and gold souks | `inside-dubais-spice-and-gold-souks` | 403 | Created | `Gemini_Souq Al Arsah Sharjah_Generated_Image.jpg` (existing Media) |
| Blog 3: Planning corporate events in the UAE | `planning-corporate-events-in-the-uae` | 454 | Created | `unsplash-1540575467063-178a50c2df87-1800.jpg` (existing Media) |

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- First dev run (`$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-guides-blogs.ts`): `guidesUpdated=6 blogsCreated=2 blogsUpdated=1`.
- Second dev run (`$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-guides-blogs.ts`): `guidesUpdated=6 blogsCreated=0 blogsUpdated=3` (no duplicates).
- **Note on frontend rendering (`ResourcesTemplates.tsx`):** Updated in `27-fix` (see below).
- **Dev server / screenshots:** `http://localhost:3000` and Chrome DevTools MCP are not running in this session, so live browser screenshots could not be captured.

---

## 27-fix Updates
1. **Shared RichText renderer (`src/components/RichTextBody.tsx` + `.prose` in `src/app/(frontend)/styles/base.css`):**
   - Created `src/components/RichTextBody.tsx` to render Lexical `paragraph` (`<p>`), `heading` (`<h2>`/`<h3>`/`<h4>`), `list` (`<ul>`/`<ol>`), `listitem` (`<li>`), `text` (`<strong>` / `<em>` format bit flags), `linebreak` (`<br />`), and `link`/`autolink` (internal `<Link>` vs external `target="_blank" rel="noopener noreferrer"`), falling back to children for unknown nodes and `fallbackParagraphs` when `value` is absent.
   - Added `.prose` typography and spacing styles to `src/app/(frontend)/styles/base.css`.
2. **Used in all 3 detail/block renderers:**
   - Added `body?: unknown` to `GuideItem` and `BlogPostItem` (`src/content/types.ts`) and mapped `body: doc.body` in `mapGuide` and `mapBlogPost` (`src/content/cmsMappers.ts`), while keeping `bodyParagraphs` / `lexicalToParagraphs` intact.
   - Updated `GuideDetailTemplate` and `BlogPostTemplate` (`src/templates/ResourcesTemplates.tsx`) to render `<RichTextBody value={...} fallbackParagraphs={...} className="prose" />`.
   - Updated `case 'richText'` in `src/components/GeneralBlockRenderer.tsx` to render `<RichTextBody value={block.body} className="prose" />`.
3. **Blog 1 cover image fallback (`scripts/load-guides-blogs.ts`):**
   - Updated `BLOG_COVER_FILENAMES` so Blog 1 checks `['Gemini_Generated_Dubai_Creek_Image.jpg', 'Dubai Creek Dhow Cruise.jpg']` and uses the first image found in Media.
   - Re-ran `pnpm lint` (exit 0), `pnpm typecheck` (exit 0), and `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm tsx scripts/load-guides-blogs.ts`.
