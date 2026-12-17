import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { convertMarkdownToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'
import type { BlogPost } from '../src/payload-types'

interface ParsedGuide {
  kind: 'guide'
  num: number
  title: string
  tag: string
  intro: string
  body: string
}

interface ParsedBlog {
  kind: 'blog'
  num: number
  title: string
  category: string
  summary: string
  body: string
}

type ParsedItem = ParsedGuide | ParsedBlog

const SOURCE_PATH = path.resolve(process.cwd(), 'scripts', 'data', 'guides-blogs-approved.md')

const GUIDE_SLUGS_BY_NUM: Record<number, string> = {
  1: 'best-time-to-visit-the-uae',
  2: 'what-to-wear-in-the-uae',
  3: 'a-first-timers-dubai',
  4: 'abu-dhabi-with-children',
  5: 'three-days-in-the-mountains',
  6: 'easy-visa-trips-from-the-uae',
}

const BLOG_COVER_FILENAMES: Record<number, string[]> = {
  1: ['Gemini_Generated_Dubai_Creek_Image.jpg', 'Dubai Creek Dhow Cruise.jpg'],
  2: ['Gemini_Souq Al Arsah Sharjah_Generated_Image.jpg'],
  3: ['unsplash-1540575467063-178a50c2df87-1800.jpg'],
}

function toSlug(val: string): string {
  return val
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
}

function parseSource(markdown: string): ParsedItem[] {
  const chunks = markdown
    .split(/^@@\s+/m)
    .map((c) => c.trim())
    .filter(Boolean)

  const items: ParsedItem[] = []
  for (const chunk of chunks) {
    const lines = chunk.split(/\r?\n/)
    const header = lines[0].trim()
    const match = /^(GUIDE|BLOG)\s+(\d+)$/.exec(header)
    if (!match) {
      throw new Error(`Unexpected section header: "${header}"`)
    }
    const kind = match[1]
    const num = Number(match[2])
    const bodyIdx = lines.findIndex((l) => l.trim() === 'body:')
    if (bodyIdx < 0) {
      throw new Error(`Missing body: in "${header}"`)
    }
    const meta: Record<string, string> = {}
    for (let i = 1; i < bodyIdx; i++) {
      const line = lines[i]
      const colonIdx = line.indexOf(':')
      if (colonIdx > 0) {
        const key = line.slice(0, colonIdx).trim()
        const val = line.slice(colonIdx + 1).trim()
        meta[key] = val
      }
    }
    const body = lines
      .slice(bodyIdx + 1)
      .join('\n')
      .trim()

    if (kind === 'GUIDE') {
      items.push({
        kind: 'guide',
        num,
        title: meta.title || '',
        tag: meta.tag || '',
        intro: meta.intro || '',
        body,
      })
    } else {
      items.push({
        kind: 'blog',
        num,
        title: meta.title || '',
        category: meta.category || '',
        summary: meta.summary || '',
        body,
      })
    }
  }
  return items
}

async function findMediaIdByFilename(payload: Payload, filename: string): Promise<number | undefined> {
  const res = await payload.find({
    collection: 'media',
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
    select: { filename: true },
    overrideAccess: true,
  })
  return res.docs[0]?.id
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
    console.error('[load-guides-blogs] Refusing to write to production without --allow-production.')
    process.exit(1)
  }

  const raw = fs.readFileSync(SOURCE_PATH, 'utf8')
  const items = parseSource(raw)
  const payload = await getPayload({ config })
  const editorConfig = await editorConfigFactory.default({ config: payload.config })
  const todayIso = new Date().toISOString().slice(0, 10)

  let guidesUpdated = 0
  let blogsCreated = 0
  let blogsUpdated = 0

  for (const item of items) {
    const wordCount = item.body.split(/\s+/).filter(Boolean).length
    const lexicalBody = convertMarkdownToLexical({
      editorConfig,
      markdown: item.body,
    })

    if (item.kind === 'guide') {
      const targetSlug = GUIDE_SLUGS_BY_NUM[item.num] || toSlug(item.title)
      const existing = await payload.find({
        collection: 'guides',
        where: { slug: { equals: targetSlug } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      const doc = existing.docs[0]
      if (!doc) {
        throw new Error(`[load-guides-blogs] Guide not found for slug "${targetSlug}"`)
      }

      const updateData: Record<string, unknown> = {
        body: lexicalBody,
        _status: 'published',
      }
      if (doc.title !== item.title) updateData.title = item.title
      if (doc.tag !== item.tag) updateData.tag = item.tag
      if (doc.intro !== item.intro) updateData.intro = item.intro

      console.log(
        `[GUIDE ${item.num}] ${dryRun ? '[dry-run] ' : ''}UPDATE "${targetSlug}" (${wordCount} words)`,
      )
      if (!dryRun) {
        await payload.update({
          collection: 'guides',
          id: doc.id,
          data: updateData,
          overrideAccess: true,
        })
      }
      guidesUpdated++
    } else {
      const targetSlug = toSlug(item.title)
      const existing = await payload.find({
        collection: 'blogPosts',
        where: { slug: { equals: targetSlug } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
      const doc = existing.docs[0]
      const candidates = BLOG_COVER_FILENAMES[item.num] || []
      let coverFilename: string | undefined
      let coverId: number | undefined
      for (const candidate of candidates) {
        const id = await findMediaIdByFilename(payload, candidate)
        if (id) {
          coverFilename = candidate
          coverId = id
          break
        }
      }

      if (doc) {
        const updateData: Record<string, unknown> = {
          title: item.title,
          category: item.category,
          summary: item.summary,
          body: lexicalBody,
          _status: 'published',
        }
        if (!doc.coverImage && coverId) updateData.coverImage = coverId
        if (!doc.publishedDate) updateData.publishedDate = todayIso

        console.log(
          `[BLOG ${item.num}] ${dryRun ? '[dry-run] ' : ''}UPDATE "${targetSlug}" (${wordCount} words, cover=${coverFilename || 'none'})`,
        )
        if (!dryRun) {
          await payload.update({
            collection: 'blogPosts',
            id: doc.id,
            data: updateData,
            overrideAccess: true,
          })
        }
        blogsUpdated++
      } else {
        console.log(
          `[BLOG ${item.num}] ${dryRun ? '[dry-run] ' : ''}CREATE "${targetSlug}" (${wordCount} words, cover=${coverFilename || 'none'})`,
        )
        if (!dryRun) {
          await payload.create({
            collection: 'blogPosts',
            data: {
              title: item.title,
              slug: targetSlug,
              category: item.category,
              summary: item.summary,
              body: lexicalBody as BlogPost['body'],
              publishedDate: todayIso,
              ...(coverId ? { coverImage: coverId } : {}),
              _status: 'published',
            },
            overrideAccess: true,
          })
        }
        blogsCreated++
      }
    }
  }

  console.log(
    `[load-guides-blogs] Done (dryRun=${dryRun}). guidesUpdated=${guidesUpdated} blogsCreated=${blogsCreated} blogsUpdated=${blogsUpdated}`,
  )
  process.exit(0)
}

run().catch((err) => {
  console.error('[load-guides-blogs] Fatal error:', err)
  process.exit(1)
})
