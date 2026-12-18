# 31: Mark an enquiry "not sent" when email isn't set up

## Request
On live, all 10 enquiries (5–18 Dec 2026) show `emailStatus: "sent"`, and none reached uae@ab.tours. The CMS must tell the truth: when the website can't actually send email, the enquiry must say so.

## Cause (verified)
- `src/payload.config.ts` ~line 172 only adds the Nodemailer adapter when `SMTP_HOST` is set.
- Without it, Payload uses its built-in **console** adapter. Its `sendEmail` only logs "Email attempted without being configured" and resolves without an error:
  - `node_modules/payload/dist/email/consoleEmailAdapter.js`, adapter `name: 'console'`;
  - set up in `node_modules/payload/dist/index.js` ~line 397 as `payload.email`.
- `src/app/api/enquiry/route.ts` ~line 314–326 then writes `emailStatus: 'sent'`, because no error was thrown.

## Build
1. In `route.ts`, before calling `payload.sendEmail`, check whether a real email adapter is active: `payload.email?.name === 'console'` means it is not.
   - **Recipient set, but no real adapter:** don't call `sendEmail`. Save `emailStatus: 'not sent'` and `emailError: 'Email is not set up on the server (SMTP settings missing in Vercel). The enquiry is saved here in the CMS.'`, and log a `payload.logger.warn` line.
   - Keep the existing outcomes as they are: no recipient → `skipped`; real adapter + error → `failed` + message; real adapter + success → `sent`.
   - The visitor still sees the normal success message. The enquiry is saved, so the visitor did nothing wrong.
2. In `src/collections/Enquiries.ts`, add `'emailStatus'` to `admin.defaultColumns`, so the team can see the status in the Enquiries list without opening each one.
   - This only changes the admin list. There's no schema change and no migration (`emailStatus` is already a text field).
3. Write **no** script to change the 10 existing enquiries. Old records stay as they are.

**Don't change:** the form fields, validation, the success messages, the email content or subject, the routing (leisure / outbound / b2b), or the SMTP config itself.

## Checks
- `pnpm lint`, `pnpm typecheck`.
- `grep -n "emailStatus" src/app/api/enquiry/route.ts` shows the 4 outcomes: sent, failed, skipped, not sent.
- If the dev server is available and `.env` has no `SMTP_HOST`: submit one form on **dev** (never on live). The new enquiry shows `not sent` with the explanation, and the Enquiries list has an Email status column.
- Write `reports/phase-31.md`. Commit, don't push.
