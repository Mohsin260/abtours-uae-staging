# Phase 30: form success message exactly as written in the CMS

Built 22 Dec 2026 (the prompt was committed on 18 Dec, but the code had not been built until now).

## Changes
- `src/lib/formatEnquiryMessage.ts`: `formatSuccessMessage(template, name)` returns the CMS template with `{name}` filled in, nothing else. Removed `cleanReplyTime` and the "Our team will reply within …" sentence. An empty template falls back to `DEFAULT_SUCCESS_MESSAGE`.
- `src/app/api/enquiry/route.ts`: updated call; the response no longer includes `replyTimePromise`.
- `src/lib/submitEnquiry.ts`: removed `replyTimePromise` from `EnquirySubmitResult`.
- `QuoteDrawer`: the initial success text now comes from Form Settings → `thankYouText` (via `getCMSSiteShell` → `layout.tsx`), falling back to the default sentence. A `thankYouText` that still has the `[response time]` placeholder is ignored.
- `getCMSSiteData`: no longer overrides `replyTimeText` (the static `site.ts` value and seed are unchanged).
- `FormSettings.replyTimePromise`: kept (no migration), now `admin.hidden`.

## Checks
- typecheck and eslint on the changed files: clean.
- `formatSuccessMessage('Thank you, {name}. Test.', 'Mark')` → `Thank you, Mark. Test.`; empty template → default sentence with the name.
- `grep -rn "reply within" src`: only the old migrations, which are historical.
- tests/int: 6/6 pass.
- Live check after deploy: see below.
