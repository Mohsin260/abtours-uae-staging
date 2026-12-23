# Phase 34 review: enquiry email template

Reviewed 22 Dec 2026, commit ca6359a.

## Verdict: approved, ready to push

## Checked
- `src/lib/enquiryEmail.ts` is pure (no Payload, fetch or env). Every client value goes through `escapeHtml` (which now also escapes `'`). `mailto:` is used only for valid emails; `tel:` and `wa.me` use digits only. The source-page link is always on the site's own origin.
- `route.ts`: only the email body and subject changed. Recipients, `replyTo`, `emailStatus`/`emailError`, rate limiting and the phase-30 success message are untouched.
- typecheck and eslint on the changed files: clean. `tests/int`: 3 files, 11/11 pass.
- Preview script: wrote all 10 files. `<script>` from the quote_panel sample is escaped in the HTML and plain in the text version. No raw keys (`consultationTopic`, `sourcePage:`) appear.
- Rendered request_a_quote and consultation in the browser:
  - the header, both tables, the message box, Other details, the Open in CMS button and the footer all display correctly;
  - empty rows are left out;
  - a consultation with no email shows the "No email address given" footer.
  The report listed this visual check as not done; it is done now.

## Notes (no change needed now)
- Outlook for Windows ignores `max-width`, so there the card will stretch to the full width of the reading pane. Zoho, Gmail and mobile mail apps are fine. If AB Tours staff use desktop Outlook, a later fix is an MSO-conditional 600 px wrapper table.
- The footer uses the first word of the name ("Contact Website by phone…" for the test name). This is fine for real names.
- The commit author is Beetrix360. Push with `push-as.ps1` → ablimo24x7, or Vercel will block the deploy.
