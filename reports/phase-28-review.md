# Phase 28 review: publish Privacy Policy and Terms & Conditions

Commit reviewed: `28523ab`. **Verdict: approved, ready to push.**

## Checked against prompt 28
| Item | Result |
|---|---|
| Reads `scripts/data/legal-approved.md` (committed); wording unchanged | OK |
| `[date of publishing]` → Dubai date at run time | OK ("17 December 2026" in my test) |
| Hero titles kept ("Privacy Policy", "Terms & Conditions"); leads updated | OK |
| `richText` block body replaced; doc created if missing; safe to rerun (matches by slug) | OK (code reviewed) |
| Address lines kept on separate lines | OK. Hard breaks added; the script refuses to save if no line breaks are produced |
| "Privacy Policy" in Terms section 17 links to `/privacy-policy` | OK |
| Production guard plus `RUN_LOAD_LEGAL_ONCE` hook | OK |
| Uses `RichTextBody` (no new renderer); live renders these pages from CMS `pages` docs | OK, as Antigravity confirmed |
| Lint and typecheck | Pass (I re-ran both) |

## Reviewer test
Antigravity couldn't run it on dev (the known dev DB schema issue). I ran the script's own parsing helpers with Payload's `convertMarkdownToLexical` and rendered the result with `RichTextBody`, without a database:

| Page | Headings | Lists / items | Bold | Line breaks | Links | "AB Tours" left | Placeholder left |
|---|---|---|---|---|---|---|---|
| Privacy | 12 | 4 / 21 | 5 | 4 (5-line address) | 0 | 0 | no |
| Terms | 19 | 0 / 0 | 0 | 1 (2-line contact) | 1 (`/privacy-policy`) | 0 | no |

- Both start with "Last updated: 17 December 2026".
- The first paragraph reads "AB.TOURS UAE (operating under ABT Travel and Tourism LLC), part of AB Group …".

## Before deploying
- Make sure `RUN_LOAD_GUIDES_BLOGS_ONCE` is **deleted** in Vercel. Otherwise the guides and blogs reload and overwrite any CMS edits.
- Set `RUN_LOAD_LEGAL_ONCE=true` (Production) **before** pushing, and delete it after the deploy.
- The date is the day the deploy runs. If it's deployed after midnight Dubai time, it shows that day.
