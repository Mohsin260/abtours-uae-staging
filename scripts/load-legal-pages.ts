import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { getPayload } from 'payload'
import config from '../src/payload.config'
import type { Page } from '../src/payload-types'

interface ParsedLegal {
  key: 'PRIVACY' | 'TERMS'
  slug: 'privacy-policy' | 'terms'
  heroTitle: string
  lead: string
  body: string
}

const SOURCE_PATH = path.resolve(process.cwd(), 'scripts', 'data', 'legal-approved.md')

function formatDubaiDate(date = new Date()): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Dubai',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

/**
 * Preserve consecutive lines inside a single paragraph (e.g. address blocks)
 * as Markdown hard line breaks so Lexical emits `linebreak` nodes (<br />).
 */
function preserveAddressLineBreaks(markdown: string): string {
  const lines = markdown.split(/\r?\n/)
  const out: string[] = []
  for (let i = 0; i < lines.length; i++) {
    const cur = lines[i]
    const next = lines[i + 1]
    const isContentLine =
      cur.trim().length > 0 && !cur.startsWith('#') && !cur.startsWith('- ')
    const nextIsContentLine =
      typeof next === 'string' &&
      next.trim().length > 0 &&
      !next.startsWith('#') &&
      !next.startsWith('- ')
    if (isContentLine && nextIsContentLine) {
      out.push(`${cur}  `)
    } else {
      out.push(cur)
    }
  }
  return out.join('\n')
}

function countLineBreaks(node: unknown): number {
  if (!node || typeof node !== 'object') return 0
  const obj = node as { type?: string; children?: unknown[]; root?: { children?: unknown[] } }
  let count = obj.type === 'linebreak' ? 1 : 0
  const children = obj.root?.children || obj.children
  if (Array.isArray(children)) {
    for (const child of children) {
      count += countLineBreaks(child)
    }
  }
  return count
}

function parseSource(markdown: string, dubaiDate: string): ParsedLegal[] {
  const chunks = markdown
    .split(/^@@\s+/m)
    .map((c) => c.trim())
    .filter(Boolean)

  const items: ParsedLegal[] = []
  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/)
    const key = lines[0].trim()
    if (key !== 'PRIVACY' && key !== 'TERMS') {
      throw new Error(`Unexpected section header: "${key}"`)
    }
    const bodyIdx = lines.findIndex((l) => l.trim() === 'body:')
    if (bodyIdx < 0) {
      throw new Error(`Missing body: in "${key}"`)
    }
    const meta: Record<string, string> = {}
    for (let i = 1; i < bodyIdx; i++) {
      const line = lines[i]
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0) {
        meta[line.slice(0, colonIdx).trim()] = line.slice(colonIdx + 1).trim()
      }
    }

    let body = lines
      .slice(bodyIdx + 1)
      .join('\n')
      .trim()
      .replaceAll('[date of publishing]', dubaiDate)

    if (key === 'TERMS') {
      body = body.replace(
        'described in our Privacy Policy.',
        'described in our [Privacy Policy](/privacy-policy).',
      )
    }
    body = preserveAddressLineBreaks(body)

    items.push({
      key,
      slug: key === 'PRIVACY' ? 'privacy-policy' : 'terms',
      heroTitle: key === 'PRIVACY' ? 'Privacy Policy' : 'Terms & Conditions',
      lead: meta.lead || '',
      body,
    })
  }
  return items
}

async function run() {
  const args = process.argv.slice(2)
  const dryRun = args.includes('--dry-run')
  const allowProduction = args.includes('--allow-production')

  const dbUri = process.env.DATABASE_URI || process.env.DATABASE_URL || ''
  const isProdDb =
    process.env.VERCEL_ENV === 'production' ||
    (process.env.NODE_ENV === 'production' && !dbUri.includes('localhost'))

  if (isProdDb && !allowProduction && !dryRun) {
    console.error('[load-legal-pages] Refusing to write to production without --allow-production.')
    process.exit(1)
  }

  const dubaiDate = formatDubaiDate()
  const raw = fs.readFileSync(SOURCE_PATH, 'utf8')
  const items = parseSource(raw, dubaiDate)

  const payload = await getPayload({ config })
  const editorConfig = await editorConfigFactory.default({ config: payload.config })

  let updated = 0
  let created = 0

  for (const item of items) {
    const lexicalBody = convertMarkdownToLexical({
      editorConfig,
      markdown: item.body,
    })
    const lineBreaks = countLineBreaks(lexicalBody)
    if (lineBreaks === 0) {
      throw new Error(
        `[load-legal-pages] Expected linebreak nodes for address block in "${item.slug}", got 0`,
      )
    }

    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: item.slug } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = existing.docs[0]

    if (doc) {
      const nextLayout = Array.isArray(doc.layout)
        ? doc.layout.map((block) => {
            if (block.blockType === 'plainHero') {
              return {
                ...block,
                eyebrow: block.eyebrow || 'Legal',
                title: block.title || item.heroTitle,
                lead: item.lead,
              }
            }
            if (block.blockType === 'richText') {
              return {
                ...block,
                body: lexicalBody as NonNullable<
                  Extract<NonNullable<Page['layout']>[number], { blockType: 'richText' }>['body']
                >,
              }
            }
            return block
          })
        : [
            {
              blockType: 'plainHero' as const,
              eyebrow: 'Legal',
              title: item.heroTitle,
              lead: item.lead,
            },
            {
              blockType: 'richText' as const,
              body: lexicalBody as NonNullable<
                Extract<NonNullable<Page['layout']>[number], { blockType: 'richText' }>['body']
              >,
            },
          ]

      console.log(
        `[${item.key}] ${dryRun ? '[dry-run] ' : ''}UPDATE "${item.slug}" (date="${dubaiDate}", lineBreaks=${lineBreaks})`,
      )
      if (!dryRun) {
        await payload.update({
          collection: 'pages',
          id: doc.id,
          data: {
            layout: nextLayout,
            _status: 'published',
          },
          overrideAccess: true,
        })
      }
      updated++
    } else {
      console.log(
        `[${item.key}] ${dryRun ? '[dry-run] ' : ''}CREATE "${item.slug}" (date="${dubaiDate}", lineBreaks=${lineBreaks})`,
      )
      if (!dryRun) {
        await payload.create({
          collection: 'pages',
          data: {
            title: item.heroTitle,
            slug: item.slug,
            layout: [
              {
                blockType: 'plainHero',
                eyebrow: 'Legal',
                title: item.heroTitle,
                lead: item.lead,
              },
              {
                blockType: 'richText',
                body: lexicalBody as NonNullable<
                  Extract<NonNullable<Page['layout']>[number], { blockType: 'richText' }>['body']
                >,
              },
            ],
            _status: 'published',
          },
          overrideAccess: true,
        })
      }
      created++
    }
  }

  console.log(`[load-legal-pages] Done (dryRun=${dryRun}). updated=${updated} created=${created}`)
  process.exit(0)
}

run().catch((err) => {
  console.error('[load-legal-pages] Fatal error:', err)
  process.exit(1)
})
