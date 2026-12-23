# Phase 34 Report — Branded HTML & Plain-Text Enquiry Email Template

## Summary
1. **Pure Email Builder (`src/lib/enquiryEmail.ts`):**
   - Implemented `buildEnquiryEmail({ data, route, interestedIn, enquiryId, adminUrl, siteOrigin, submittedAt })` and exported `escapeHtml` (escaping `&`, `<`, `>`, `"`, `'`). Pure module with no Payload, `fetch`, or `process.env` reads.
   - **Subject:** `[{Route}] New {form name}: {interestedIn} · {client name}` (routes: `Leisure` / `Outbound` / `B2B`; form names: `quote request`, `consultation request`, `partner enquiry`, `enquiry`; `interestedIn` trimmed to 80 chars with `…`; line breaks stripped).
   - **HTML layout:** Table-based with inline styles only (no `<style>`, no classes, no web fonts, no external CSS, no JS, no remote images) on `#f5efe6` outer background with `max-width: 600px` white card, `#e2d8c8` borders, `Arial, Helvetica, sans-serif`, `#263259` navy header band (`AB TOURS UAE`, title, Dubai time `Asia/Dubai` timestamp + route + ref), **Client details** table, request table (**Trip request** / **Consultation request** / **Partnership details**), **Message** sand `#ede5d8` box (omitted when empty, `\n` -> `<br>` after escaping), **Other details** grey table (clickable `siteOrigin + sourcePage`, route, conditional UTM campaign, reference), bulletproof **"Open in CMS"** navy button, and reply/contact footer note.
   - **Formatting & safety:** Empty rows omitted; `YYYY-MM-DD` dates formatted as `30 Dec 2026`; travellers formatted as `1 adult`, `2 adults`, `1 adult, 1 child` (omitting `0 children`); `mailto:` only for valid emails; `tel:` + conditional `https://wa.me/{digits}` (8–15 digits); `enquiry_band.contact` mapped to `Email` or `Phone / WhatsApp`.
   - **Plain-text version:** Matching section headings, labels, values, and `Open in CMS` link.
2. **Route Integration (`src/app/api/enquiry/route.ts`):**
   - Replaced inline `lines` / `textBody` / `htmlBody` / `subject` with `buildEnquiryEmail(...)` and imported `escapeHtml` if needed (no remaining inline HTML building in `route.ts`).
   - Preserved all recipient routing, `replyTo`, `emailStatus` / `emailError`, rate limiting, and success messages.
3. **Preview Script & `.gitignore` (`scripts/preview-enquiry-email.ts`, `.gitignore`):**
   - Added `tmp/` to `.gitignore`.
   - Created `scripts/preview-enquiry-email.ts` generating realistic fake-data samples (including multiline + `<script>alert(1)</script>` escaping test, and no-email/no-message consultation) into:
     - `tmp/email-previews/quote_panel.html` & `tmp/email-previews/quote_panel.txt`
     - `tmp/email-previews/request_a_quote.html` & `tmp/email-previews/request_a_quote.txt`
     - `tmp/email-previews/consultation.html` & `tmp/email-previews/consultation.txt`
     - `tmp/email-previews/partner.html` & `tmp/email-previews/partner.txt`
     - `tmp/email-previews/enquiry_band.html` & `tmp/email-previews/enquiry_band.txt`
4. **Unit Tests (`tests/int/enquiry-email.int.spec.ts`):**
   - Added 5 Vitest tests covering subject formatting for all 5 types, empty-row omission, raw-key absence, `<script>` escaping in HTML vs plain text, date/traveller formatting, no-email footer, and `enquiry_band` email/phone contact mapping.

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- `pnpm tsx scripts/preview-enquiry-email.ts`: passed (exit 0), wrote all 10 preview files in `tmp/email-previews/`.
- `$env:PLAYWRIGHT_NO_PUSH='1'; pnpm test:int`: **3 test files passed (11/11 tests)**:
  - `tests/int/enquiry-email.int.spec.ts`: 5 passed
  - `tests/int/access-and-enquiries.int.spec.ts`: 5 passed
  - `tests/int/api.int.spec.ts`: 1 passed
- **Browser preview check:** Chrome DevTools MCP is not running in this session, so opening the 5 HTML preview files in Chrome at 600 px and 375 px remains to be visually inspected.
