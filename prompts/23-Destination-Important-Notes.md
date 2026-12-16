# 23 — "Important notes" on international holiday packages

## Request (from Mark)
Mark wants to add important notes below the day-by-day itinerary on international holiday pages. For example:
"Starting from rates per person and are subject to availability at the time of booking."

He tried the **Visa Note** field, but it only allows 40 characters.

## What we found (verified in the code and on live)
- In `src/collections/Destinations.ts` (~line 144), `visaNote` is a `text` field with `maxLength: 40`. Its description is "Fact tile value (up to 40 characters)."
- `visaNote` is mapped in `src/content/cmsMappers.ts` (~line 378), but **no template shows it**. `DestinationDetailTemplate.tsx` never renders it, so a longer limit would show nothing to visitors.
- On live, 0 of the 53 destinations have a `visaNote` value.
- The detail page is `src/templates/DestinationDetailTemplate.tsx`. The itinerary is `<DestinationDaysAccordion>` (~line 138), followed by the gallery.

## Build
1. **New field** in `Destinations.ts`, placed directly after `days`:
   - `name: 'importantNotes'`, `type: 'textarea'`, `label: 'Important notes'`, `maxLength: 1000`
   - admin description: "Optional notes shown below the day-by-day itinerary, e.g. rate conditions or what to bring (up to 1,000 characters). Press Enter for a new line."
   - Not required. No localization.
2. **Add the field to the content layer:**
   - add `importantNotes?: string` to the destination type in `src/content/types.ts`;
   - map it in `cmsMappers.ts` as `doc.importantNotes || undefined`, trimmed;
   - static fallback data needs no value.
3. **Show it** in `DestinationDetailTemplate.tsx`, directly below `<DestinationDaysAccordion>` and above the gallery. Show it only when it has text.
   - Heading: `<h3>` "Important notes", styled like the "Day-by-day itinerary" heading (`marginBottom: '16px'`). Wrapper `className="rv"`, with `marginTop` matching the accordion's (`34px`).
   - Body: one `<p>` with `whiteSpace: 'pre-line'`, so Mark's line breaks show. Use the same colour and size as the short description above it (`#3C4A66`), `maxWidth: '680px'`.
   - Plain text only: no HTML and no markdown.
   - It must look right at 1440, 768 and 375 px, and must not push the request-a-quote sidebar out of place.
4. **Leave `visaNote` exactly as it is.** Don't rename it, remove it or change its limit. Prefer adding over renaming (project rule).
5. **Migration:** run `pnpm migrate:create` with the name `phase_23_destination_important_notes`.
   - It should only add an `important_notes` column (varchar) to `destinations` and `_destinations_v`.
   - Check the generated SQL by hand: nothing may be dropped or recreated. Show the up and down SQL in the report.
6. Change nothing else.
7. Run `pnpm lint`, `pnpm typecheck`, `pnpm generate:types` and `pnpm build`. Then on dev:
   - add a two-line note to one destination and publish it; it shows below the itinerary with the line break kept;
   - a destination without a note shows no heading and no empty gap;
   - typing more than 1,000 characters shows the length error in the admin;
   - remove the test note afterwards.
8. Write `reports/phase-23.md`. Commit, don't push.

## After the push (for Anees and Claude)
- Check on live that a destination without notes looks unchanged.
- Tell Mark the field is ready: "Important notes", below "Day-by-day itinerary" in each International Holiday package.
