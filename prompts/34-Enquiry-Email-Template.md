# 34: A clean, professional email template for website enquiries

## Request
Enquiry emails now arrive at uae@ab.tours (verified 22 Dec 2026, enquiry #11). They look like a raw data dump:
- The title is "New enquiry (consultation)".
- Under it is a bullet list of raw keys: `type: consultation`, `sourcePage: …`, `consultationTopic: …`, `preferredDate: 2026-12-30`.
- The subject is `[AB Tours UAE · LEISURE] New consultation: UAE experience`.

Replace this with a branded, easy-to-read email:
1. **Client details** in a formatted table.
2. **What they asked for** (the package, trip or service) in a second formatted table.
3. **Everything else** below the tables: the message, where it came from, and the CMS link.

## Where the code is now (verified)
- `src/app/api/enquiry/route.ts` ~lines 291–312 build `textBody` and `htmlBody` inline from `rawSubmission`. Each key/value becomes one `<li>`.
- ~line 331: `payload.sendEmail({ to, replyTo, subject, text, html })`. The subject is built inline there.
- `escapeHtml()` is at ~line 92 of the same file.
- The 5 form types and their fields are the zod schemas in `src/lib/enquiryUtils.ts`: `quote_panel`, `request_a_quote`, `consultation`, `partner`, `enquiry_band`. `buildInterestedIn()` is in `route.ts` ~line 78.
- Brand colours (from the site CSS): navy `#263259`, navy-deep `#18213f`, ink `#1c2440`, green `#14804a`, sand `#ede5d8`, cream `#f5efe6`, line `#e2d8c8`.

## Build

### 1. New module `src/lib/enquiryEmail.ts`
Export a **pure** function, with no Payload, no fetch and no env reads inside it:

```ts
buildEnquiryEmail(input: {
  data: EnquirySubmission
  route: EnquiryRoute
  interestedIn: string
  enquiryId: string | number
  adminUrl: string
  siteOrigin: string
  submittedAt: Date
}): { subject: string; html: string; text: string }
```

Move `escapeHtml` here (export it), and import it back into `route.ts` if anything else there still uses it.

### 2. Subject
`[{Route}] New {form name}: {interestedIn} · {client name}`
- Route labels: `Leisure`, `Outbound`, `B2B`.
- Form names: `quote_panel` → "quote request", `request_a_quote` → "quote request", `consultation` → "consultation request", `partner` → "partner enquiry", `enquiry_band` → "enquiry".
- Example: `[Leisure] New consultation request: UAE experience · Website Test`
- Trim `interestedIn` to 80 characters with "…". Strip any line breaks from the subject.

### 3. HTML layout (email-safe)
Use **table-based layout with inline styles only**: no `<style>` block, no classes, no web fonts, no external CSS, no JavaScript. It must look right in Zoho Mail, Gmail and Outlook.
- Outer table 100% width on cream `#f5efe6`. Inner card max-width 600px, white, 1px border `#e2d8c8`, centred.
- Font: `Arial, Helvetica, sans-serif`. Body text 14px `#1c2440`, labels 13px `#5b6275`.
- **Header band:** navy `#263259` with white text:
  - "AB Tours UAE" (small caps-style, letter-spacing)
  - title, for example **"New consultation request"**
  - one line below: `Received {date, time} (Dubai time) · {Route} · Ref #{enquiryId}`
- **No images.** Don't load the logo from a URL, because many mail apps block remote images.
- **Section 1, "Client details":** a 2-column table (label | value). Rows have 10px padding, a bottom border `#e2d8c8`, and labels in column 1 at 38% width.
- **Section 2, the request:** same table style. Its heading depends on the type: "Trip request" (quote_panel, request_a_quote, enquiry_band), "Consultation request", or "Partnership details".
- **Section 3, "Message":** the client's message in a sand `#ede5d8` box. Keep line breaks: escape first, then turn `\n` into `<br>`. Leave the whole section out if there's no message.
- **Section 4, "Other details":** a small grey table with:
  - Source page, as a full clickable link: `siteOrigin + sourcePage`
  - Route
  - Campaign (UTM source / medium / campaign). Show it only if any are set, as one line, e.g. `google / cpc / winter-promo`.
  - Reference: `#{enquiryId}`
- **Button:** "Open in CMS" linking to `adminUrl`. Build it as a table cell with navy background and white bold text (bulletproof button, no images).
- **Footer line** (small grey):
  - If the client gave a valid email: "Reply to this email to answer {first name} directly."
  - Otherwise: "No email address given. Contact {first name} by phone or WhatsApp."

### 4. Rows per form type
Use human labels, never raw keys. **Leave a row out when its value is empty.** Never show `type`, `website`, `loadedAt`, `sourcePage` (it's in Other details), or the UTM fields inside the two main tables.

**Client details (all types)**
| Label | Value |
|---|---|
| Name | `name` |
| Email | `email` as a `mailto:` link |
| Phone / WhatsApp | `phone`, as a `tel:` link, plus a separate "WhatsApp" link to `https://wa.me/{digits only}`. Only show the WhatsApp link if the number has 8–15 digits. |
| Preferred contact | `preferredContact` (request_a_quote) |
| Company | `company` (partner) |
| Country | `country` (partner) |
| Licence number | `licenceNumber` (partner) |
| Contact | `enquiry_band.contact`. If it's a valid email, show it as **Email** (mailto). Otherwise show it as **Phone / WhatsApp**, with the same links as above. |

**Request: `request_a_quote`**
| Label | Value |
|---|---|
| Interested in | `selectedOptions` joined with ", " |
| Destinations | `whereTo` |
| Start date | `startDate`, formatted `30 Dec 2026` |
| Length | `{nights} nights` |
| Travellers | e.g. `2 adults, 1 child` (see the formatting rules below) |
| Budget | `budget` |

**Request: `quote_panel`**: Interested in (`interestedIn`), Travel dates (`travelDates`, as given), Travellers (`adults`/`children`).

**Request: `enquiry_band`**: Interested in, Travel dates, Travellers (the `travellers` string as given).

**Request: `consultation`**: Topic (`consultationTopic`), Method (`consultationMethod`), Preferred date (`preferredDate`, formatted), Time of day (`timeSlot`).

**Request: `partner`**: Partner type (`partnerType`), Interested in (`interestedIn`).

**Formatting rules**
- **Dates:** format `YYYY-MM-DD` as `30 Dec 2026`. If a date string isn't in that form, show it as given (escaped).
- **Received time:** `submittedAt` in `Asia/Dubai`, e.g. `22 Dec 2026, 9:45 AM`. Use `Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', … })`.
- **Travellers:** `1 adult` / `2 adults`. Leave children out when there are 0; otherwise `1 child` / `2 children`.
- **Escaping:** run every client-supplied value through `escapeHtml` before putting it in the HTML, including in `href` attributes. Only build `href`s from values that pass these checks: a valid email for `mailto:`, digits for `tel:` and `wa.me`, and `siteOrigin`/`adminUrl` (which we build ourselves). `escapeHtml` must also escape `'` (to `&#39;`).

### 5. Plain-text version
Same order and labels, as readable plain text:

```
NEW CONSULTATION REQUEST
Received 22 Dec 2026, 9:45 AM (Dubai time) · Leisure · Ref #11

CLIENT DETAILS
Name:               Website Test
Phone / WhatsApp:   +971500000000
…

CONSULTATION REQUEST
Topic:              UAE experience
…

MESSAGE
…

OTHER DETAILS
Source page:        https://uae.ab.tours/contact/consultation-request
Open in CMS:        https://uae.ab.tours/admin/collections/enquiries/11
```

### 6. Use it in `route.ts`
Replace the inline `lines` / `textBody` / `htmlBody` / subject code with one call to `buildEnquiryEmail(...)`. Pass `submittedAt: new Date(enquiryDoc.createdAt)` and `siteOrigin: origin`. Pass the result's `subject`, `html` and `text` to `sendEmail`.

### 7. Preview script (for review, sends nothing)
Add `scripts/preview-enquiry-email.ts`. It renders one sample of **each of the 5 types** with realistic fake data, written to `tmp/email-previews/{type}.html` and `.txt`. `tmp/` must be git-ignored; add it to `.gitignore` if it isn't already.
- One sample must include a message with line breaks and `<script>alert(1)</script>` to prove escaping.
- One sample must have no email and no message.
- Use fake data only (e.g. `Sara Ahmed`, `sara@example.com`, `+971 50 123 4567`), never real client details.

**Don't change:**
- recipients, the `emailStatus` / `emailError` logic, the `replyTo` behaviour
- the form fields or zod schemas
- the enquiry saved in the CMS
- rate limiting, or the success message (phase 30)

Don't send any real emails, and don't submit forms on the live site.

## Checks
- `pnpm lint`, `pnpm typecheck`.
- New test file `tests/int/enquiry-email.int.spec.ts`, testing the pure function only (no DB needed):
  - the subject format for each type
  - empty fields produce no row (e.g. no "Budget" row when `budget` is empty)
  - `<script>` in the message comes out escaped in the HTML and unchanged in the text
  - a consultation without an email shows the "No email address given" footer
  - `2026-12-30` → `30 Dec 2026`; 2 adults / 0 children → `2 adults`; 1 / 1 → `1 adult, 1 child`
  - `enquiry_band` with `contact` = an email shows an Email row; with a phone number it shows Phone / WhatsApp
  - raw keys such as `consultationTopic` or `sourcePage:` never appear in the HTML
- Existing tests in `tests/int` still pass (`PLAYWRIGHT_NO_PUSH=1`).
- Run the preview script and open the 5 HTML files in a browser at 600px and 375px wide. List them in the report.
- Write `reports/phase-34.md`: what changed, the test results, and the preview file paths. **Commit, don't push.**
