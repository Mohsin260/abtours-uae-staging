# Phase 31 Report — Mark Enquiries `"not sent"` When Email Isn't Set Up

## Summary
1. **Enquiry API (`src/app/api/enquiry/route.ts`):**
   - Before calling `payload.sendEmail`, checked `if (recipient && payload.email?.name === 'console')`.
   - When no real SMTP adapter is configured (console adapter active), skips `payload.sendEmail`, logs a `payload.logger.warn(...)` message, and saves:
     - `emailStatus: 'not sent'`
     - `emailError: 'Email is not set up on the server (SMTP settings missing in Vercel). The enquiry is saved here in the CMS.'`
   - Preserved all existing outcomes (`'sent'`, `'failed'`, `'skipped'`) and the visitor-facing 200 success response.
2. **Enquiries Admin List (`src/collections/Enquiries.ts`):**
   - Added `'emailStatus'` to `admin.defaultColumns` so the Enquiries list displays the **Email status** column directly without needing to open each record. No schema change or migration needed.

## `emailStatus` Check (`src/app/api/enquiry/route.ts`)
- Line 274: `emailStatus: 'pending'` (initial record before sending)
- Line 324: `emailStatus: 'not sent'`
- Line 340: `emailStatus: 'sent'`
- Line 348: `emailStatus: 'failed'`
- Line 357: `emailStatus: 'skipped'`

## Verification
- `pnpm lint`: passed (exit 0).
- `pnpm typecheck` (`tsc --noEmit`): passed (exit 0).
- **Dev server form submission:** `http://localhost:3000` is not running in this session, so submitting a test enquiry form on dev was not run.
