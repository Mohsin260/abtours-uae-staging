import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload } from 'payload'
import { generateNKeysBetween } from 'payload/shared'
import config from '../src/payload.config'

type ConsentStatus = 'yes' | 'pending' | 'no'

interface ParsedTestimonial {
  num: number
  consent: ConsentStatus
  name: string
  countryOrCompany: string
  quote: string
}

const DEFAULT_SOURCE_PATH = path.resolve(
  process.cwd(),
  'scripts',
  'data',
  'testimonials-approved.md',
)
const PLACEHOLDER_QUOTE_RE = /^\[Testimonial \d+ from the CMS\.\]$/

function parseTestimonials(markdown: string): ParsedTestimonial[] {
  const cleaned = markdown
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('#'))
    .join('\n')

  const chunks = cleaned
    .split(/^@@\s+/m)
    .map((c) => c.trim())
    .filter(Boolean)

  const items: ParsedTestimonial[] = []
  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/)
    const header = lines[0].trim()
    const match = /^TESTIMONIAL\s+(\d+)$/.exec(header)
    if (!match) {
      throw new Error(`Unexpected section header: "${header}"`)
    }
    const num = Number(match[1])
    const fields: Record<string, string> = {}
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (!line) continue
      const colonIdx = line.indexOf(':')
      if (colonIdx <= 0) continue
      const key = line.slice(0, colonIdx).trim()
      const val = line.slice(colonIdx + 1).trim()
      fields[key] = val
    }

    const consentRaw = (fields.Consent || '').toLowerCase()
    if (consentRaw !== 'yes' && consentRaw !== 'pending' && consentRaw !== 'no') {
      throw new Error(
        `[TESTIMONIAL ${num}] Invalid Consent value "${fields.Consent || ''}". Expected yes, pending, or no.`,
      )
    }

    const name = fields.Name || ''
    const countryOrCompany = fields['Country or company'] || ''
    const quote = fields.Quote || ''

    if (!quote || !name || !countryOrCompany) {
      throw new Error(
        `[TESTIMONIAL ${num}] Missing required field (Quote, Name, and Country or company must all be present).`,
      )
    }

    if (consentRaw === 'yes' && (name.includes('[') || countryOrCompany.includes('['))) {
      throw new Error(
        `[TESTIMONIAL ${num}] Consent is "yes" but placeholder "[" is still present in Name ("${name}") or Country or company ("${countryOrCompany}").`,
      )
    }

    items.push({
      num,
      consent: consentRaw,
      name,
      countryOrCompany,
      quote,
    })
  }

  return items
}

function getArgValue(args: string[], flag: string): string | undefined {
  const eq = args.find((a) => a.startsWith(`${flag}=`))
  if (eq) return eq.slice(flag.length + 1)
  const idx = args.indexOf(flag)
  if (idx >= 0 && idx + 1 < args.length) return args[idx + 1]
  return undefined
}

async function run() {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const allowProduction = args.includes('--allow-production')
  const fileArg = getArgValue(args, '--file')
  const sourcePath = fileArg ? path.resolve(process.cwd(), fileArg) : DEFAULT_SOURCE_PATH

  const dbUri = process.env.DATABASE_URI || process.env.DATABASE_URL || ''
  const isProdDb =
    process.env.VERCEL_ENV === 'production' ||
    (process.env.NODE_ENV === 'production' && !dbUri.includes('localhost'))

  if (isProdDb && !allowProduction && !dryRun) {
    console.error('[load-testimonials] Refusing to write to production without --allow-production.')
    process.exit(1)
  }

  const raw = fs.readFileSync(sourcePath, 'utf8')
  const items = parseTestimonials(raw)

  const consentedItems = items.filter((item) => item.consent === 'yes')
  if (consentedItems.length === 0) {
    console.log('No consented testimonials yet, nothing changed')
    process.exit(0)
  }

  const payload = await getPayload({ config })
  const existingRes = await payload.find({
    collection: 'testimonials',
    limit: 500,
    depth: 0,
    sort: '_order',
    overrideAccess: true,
  })
  const existingDocs = existingRes.docs

  let placeholdersDeleted = 0
  let loaded = 0
  let skipped = 0
  let unpublished = 0

  const deletedIds = new Set<number>()
  for (const doc of existingDocs) {
    if (PLACEHOLDER_QUOTE_RE.test((doc.quote || '').trim())) {
      console.log(
        `[PLACEHOLDER] ${dryRun ? '[dry-run] ' : ''}DELETE id=${doc.id} (${doc.quote})`,
      )
      if (!dryRun) {
        await payload.delete({
          collection: 'testimonials',
          id: doc.id,
          overrideAccess: true,
        })
      }
      deletedIds.add(doc.id)
      placeholdersDeleted++
    }
  }

  const byQuote = new Map<string, (typeof existingDocs)[number]>()
  for (const doc of existingDocs) {
    if (!deletedIds.has(doc.id)) {
      byQuote.set(doc.quote.trim(), doc)
    }
  }

  const loadedIds: number[] = []
  for (const item of items) {
    const existing = byQuote.get(item.quote.trim())

    if (item.consent === 'yes') {
      if (existing) {
        console.log(
          `[TESTIMONIAL ${item.num}] ${dryRun ? '[dry-run] ' : ''}UPDATE id=${existing.id} (${item.name})`,
        )
        if (!dryRun) {
          await payload.update({
            collection: 'testimonials',
            id: existing.id,
            data: {
              name: item.name,
              countryOrCompany: item.countryOrCompany,
              consentGiven: true,
              _status: 'published',
            },
            overrideAccess: true,
          })
        }
        loadedIds.push(existing.id)
      } else {
        console.log(
          `[TESTIMONIAL ${item.num}] ${dryRun ? '[dry-run] ' : ''}CREATE (${item.name})`,
        )
        if (!dryRun) {
          const created = await payload.create({
            collection: 'testimonials',
            data: {
              quote: item.quote,
              name: item.name,
              countryOrCompany: item.countryOrCompany,
              consentGiven: true,
              _status: 'published',
            },
            overrideAccess: true,
          })
          loadedIds.push(created.id)
        }
      }
      loaded++
    } else if (item.consent === 'no') {
      if (existing && existing._status !== 'draft') {
        console.log(
          `[TESTIMONIAL ${item.num}] ${dryRun ? '[dry-run] ' : ''}UNPUBLISH id=${existing.id} (${item.name})`,
        )
        if (!dryRun) {
          await payload.update({
            collection: 'testimonials',
            id: existing.id,
            draft: true,
            data: {
              consentGiven: false,
              _status: 'draft',
            },
            overrideAccess: true,
          })
        }
        unpublished++
      } else {
        skipped++
      }
    } else {
      skipped++
    }
  }

  if (!dryRun && loadedIds.length > 0) {
    const loadedIdSet = new Set(loadedIds)
    const otherDocs = existingDocs.filter(
      (doc) => !deletedIds.has(doc.id) && !loadedIdSet.has(doc.id),
    )
    const statusById = new Map<number, 'published' | 'draft'>()
    for (const id of loadedIds) statusById.set(id, 'published')
    for (const d of otherDocs) statusById.set(d.id, d._status === 'draft' ? 'draft' : 'published')

    const orderedIds = [...loadedIds, ...otherDocs.map((d) => d.id)]
    const keys = generateNKeysBetween(null, null, orderedIds.length)
    for (let i = 0; i < orderedIds.length; i++) {
      const id = orderedIds[i]
      const targetKey = keys[i]
      const isDraft = statusById.get(id) === 'draft'
      await payload.update({
        collection: 'testimonials',
        id,
        ...(isDraft ? { draft: true } : {}),
        data: { _order: targetKey },
        overrideAccess: true,
      })
    }
  }

  console.log(
    `[load-testimonials] Done (dryRun=${dryRun}). loaded=${loaded} skipped=${skipped} unpublished=${unpublished} placeholdersDeleted=${placeholdersDeleted}`,
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('[load-testimonials] Fatal error:', err)
  process.exit(1)
})
