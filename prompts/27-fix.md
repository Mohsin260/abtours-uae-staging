# 27 fix: show headings, bullet lists and bold on guides, blog posts and CMS text blocks

Read `reports/phase-27-review.md` first. **The owner approves the template change.** It's needed so the approved content displays properly.

## 1. One shared rich-text renderer
Create `src/components/RichTextBody.tsx`. It takes Lexical JSON and renders:
- `paragraph` → `<p>`;
- `heading` (h2/h3) → `<h2>`/`<h3>`;
- `list` → `<ul>` or `<ol>` (`listType`), with `listitem` → `<li>`;
- `text`, with the format bit flags: bold → `<strong>`, italic → `<em>`;
- `linebreak` → `<br>`;
- `link` / `autolink` → `<a>` (internal links normal, external ones with `rel="noopener"` and a new tab).

Unknown nodes: render their children. Never crash.

You may use `RichText` from `@payloadcms/richtext-lexical/react` with custom converters instead, if that's cleaner. The visual result must match the styles below either way.

**Styles** (add a `.prose` class in `base.css`; don't use inline styles):
- `p`: same as now, `color: #3C4A66; font-size: 16.5px; margin-bottom: 18px` (line-height as now).
- `h2`: the site serif (`var(--serif)`), weight 400, about `28px` (smaller on phones), colour `var(--navy)`, `margin: 40px 0 14px`. Don't add a top margin before the first child.
- `h3`: serif, about `21px`.
- `ul` / `ol`: `padding-left: 22px; margin: 0 0 18px`, with `li` in the same colour and size as `p` and `margin-bottom: 8px`.
- `strong`: `font-weight: 600; color: var(--navy)`.
- `a`: the site's link colour with an underline.

## 2. Use it in three places
- **Guide detail** (`ResourcesTemplates.tsx` ~line 91): replace the `guide.bodyParagraphs.map(...)` with `<RichTextBody value={guide.body} className="prose" />`. Add the raw `body` to the mapped guide in `mapGuide` (`cmsMappers.ts` ~455).
- **Blog post detail** (~line 262): same, with `mapBlogPost` (~474).
- **CMS `richText` page block** (`GeneralBlockRenderer.tsx` ~779): use `RichTextBody` instead of `extractPlainParagraphs`. This is needed for phase 28 (Privacy, Terms).
- Keep `bodyParagraphs` / `lexicalToParagraphs` where other code uses them (search results, excerpts, SEO descriptions). Only replace the detail-page body rendering.

## 3. Blog 1 cover image
`Gemini_Generated_Dubai_Creek_Image.jpg` doesn't exist on live. In `scripts/load-guides-blogs.ts`, let each blog have a list of filenames and use the first one found: blog 1 → `['Gemini_Generated_Dubai_Creek_Image.jpg', 'Dubai Creek Dhow Cruise.jpg']`. The second one exists on live.

## Don't change
The page wording, other templates and blocks, the card or list layouts, or the hero.

## Checks
- `pnpm lint` and `pnpm typecheck`.
- Run on dev with `PLAYWRIGHT_NO_PUSH=1`. Check:
  - `/resources/travel-guides/best-time-to-visit-the-uae`: headings are serif headings, the 3 bullets under the summer section are separate list items, and the "Our planning tips" items show bold lead-ins;
  - `/resources/travel-guides/what-to-wear-in-the-uae` shows "…we will share the latest dress-code guidance ahead of your visit.";
  - a blog post renders the same way;
  - a page that already uses the `richText` block (e.g. `/privacy-policy`, which still has the placeholder) still renders its paragraph;
  - at 375 px, no horizontal scroll.
- Update `reports/phase-27.md` and commit. Don't push.
