# 30: Show each form's success message exactly as written in the CMS

## Request (from Mark)
After the Request a Quote form is sent, the website shows:
"Thank you, mark oliver. We've received your request and our team will be in touch shortly. Our team will reply within Our team will review your request and connect with you shortly.."

In the CMS, Mark's message (Settings → Form Settings → Messages → Request a Quote success message) is only:
"Thank you, {name}. We've received your request and our team will be in touch shortly."

The website must show **exactly** the CMS message, with `{name}` filled in. Nothing else.

## Cause (verified)
- `src/lib/formatEnquiryMessage.ts` lines 21–23: `formatSuccessMessage()` adds `Our team will reply within ${reply}.` whenever Form Settings → `replyTimePromise` has a value.
- `replyTimePromise` (`src/globals/FormSettings.ts` ~line 30) is **Admin only**, so editors like Mark can't see it. The seed (`src/seed/index.ts` ~766) filled it with a whole sentence (`siteData.replyTimeText`), which is why the result reads "within Our team will…".
- The same function is used for every form (`src/app/api/enquiry/route.ts` ~359–365): Quote, Consultation, Partner, and the quick forms (band, aside, drawer). So all of them have the problem.
- `replyTimePromise` is also passed as `replyTimeText` (`src/content/globals.ts` ~194 and ~243 → `layout.tsx` → `QuoteDrawer.tsx` ~40). There it is only the drawer's starting text, before a successful submit replaces it.

## Build
1. `formatSuccessMessage()`: return only the CMS template, with `{name}` replaced. Remove the reply-time sentence and the `replyTimePromise` parameter, and update the call in `route.ts`.
   - Keep the `DEFAULT_SUCCESS_MESSAGE` fallback for when the CMS message is empty.
   - Stop returning `replyTimePromise` in the API response; also remove it from `submitEnquiry.ts`'s type, if nothing else reads it.
2. `QuoteDrawer.tsx`: the starting `successText` should come from Form Settings → `thankYouText` (or the default sentence), not from `replyTimePromise`.
   - Pass it through `globals.ts` / `layout.tsx` in place of `replyTimeText`, keeping the same prop pattern.
   - After a submit it must still show the API's `successMessage`, as it does now.
3. `FormSettings.ts`: **don't remove the `replyTimePromise` field**, so there is no schema change and no migration. Add `admin: { hidden: true }` so no one edits a field that no longer does anything.
4. Remove any other code that only existed to feed the reply-time text. Leave `src/content/static/site.ts` and the seed as they are.

**Don't change:** the form fields, validation, emails to staff, the Messages fields, or how the success box looks.

## Checks
- `pnpm lint`, `pnpm typecheck`.
- Unit-check `formatSuccessMessage("Thank you, {name}. Test.", "Mark")` → `"Thank you, Mark. Test."`. Run it with an empty template too → the default sentence with the name.
- `grep -rn "reply within" src`: no results.
- Don't submit forms on live. On dev (if the dev server is available), submit Request a Quote: the green box shows exactly the CMS message.
- Write `reports/phase-30.md`. Commit, don't push.
