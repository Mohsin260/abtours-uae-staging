import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import type { Media, Page } from '@/payload-types'
import { isPlaceholderText } from '@/lib/placeholder'
import { buildPageUrl } from '@/lib/urlResolver'
import {
  mapActivity,
  mapAdventure,
  mapB2BService,
  mapBlogPost,
  mapDayTrip,
  mapDestination,
  mapEmirate,
  mapFaqGroups,
  mapGuide,
  mapHolidayStyle,
  mapPackage,
  mapPartner,
  mapTestimonial,
  mapTicket,
} from './cmsMappers'
import type {
  ActivityItem,
  AdventureItem,
  B2BServiceItem,
  BlogPostItem,
  DayTripItem,
  DestinationItem,
  EmirateItem,
  FAQGroupItem,
  GuideItem,
  HolidayStyleItem,
  PackageItem,
  PartnerItem,
  TestimonialItem,
  TicketItem,
} from './types'

function publishedWhere(isDraft: boolean, extra?: Where): Where | undefined {
  if (isDraft) return extra
  const pub: Where = { _status: { equals: 'published' } }
  return extra ? { and: [pub, extra] } : pub
}

export async function getHomepagePageFromCMS(isDraft = false): Promise<Page | null> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'pages',
    where: publishedWhere(isDraft, { isHomepage: { equals: true } }),
    limit: 1,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs[0] || null
}

export async function getPageByPathFromCMS(
  segments: string[],
  isDraft = false,
): Promise<Page | null> {
  const payload = await getPayload({ config })
  const targetUrl = `/${segments.join('/')}`
  const res = await payload.find({
    collection: 'pages',
    where: publishedWhere(isDraft),
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return (
    res.docs.find((doc) => !doc.isHomepage && buildPageUrl(doc) === targetUrl) ||
    null
  )
}

export async function getAllCMSPageSegments(): Promise<string[][]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'pages',
    where: publishedWhere(false),
    limit: 500,
    depth: 0,
    draft: false,
    overrideAccess: true,
  })
  return res.docs
    .filter((doc) => !doc.isHomepage)
    .map((doc) => buildPageUrl(doc).replace(/^\//, '').split('/').filter(Boolean))
    .filter((segs) => segs.length > 0)
}

export async function getRedirectForPath(
  pathname: string,
): Promise<{ url: string; permanent: boolean } | null> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'redirects',
    where: { from: { equals: pathname } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  })
  const doc = res.docs[0]
  if (!doc) return null

  let targetUrl: string | null = null
  if (doc.to?.type === 'custom' && doc.to.url) {
    targetUrl = doc.to.url
  } else if (doc.to?.type === 'reference' && doc.to.reference) {
    const ref = doc.to.reference
    if (typeof ref.value === 'object' && ref.value) {
      if (ref.relationTo === 'pages') {
        targetUrl = buildPageUrl(ref.value as Page)
      } else if ('slug' in ref.value && typeof ref.value.slug === 'string') {
        const { buildCollectionUrl } = await import('@/lib/urlResolver')
        targetUrl = buildCollectionUrl(ref.relationTo, ref.value.slug)
      }
    }
  }

  if (!targetUrl || targetUrl === pathname) return null
  return {
    url: targetUrl,
    permanent: doc.type !== '302',
  }
}

export interface CMSSeoDoc {
  title?: string | null
  description?: string | null
  imageUrl?: string | null
  noindex?: boolean | null
}

export async function getSeoForCollectionDoc(
  collection:
    | 'emirates'
    | 'activities'
    | 'tickets'
    | 'destinations'
    | 'dayTrips'
    | 'packages'
    | 'holidayStyles'
    | 'b2bServices'
    | 'guides'
    | 'blogPosts',
  slug: string,
  isDraft = false,
): Promise<CMSSeoDoc | null> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection,
    where: publishedWhere(isDraft, { slug: { equals: slug } }),
    limit: 1,
    depth: 1,
    draft: isDraft,
    overrideAccess: true,
  })
  const doc = res.docs[0] as
    | {
        meta?: {
          title?: string | null
          description?: string | null
          image?: number | Media | null
          noindex?: boolean | null
        }
      }
    | undefined
  if (!doc?.meta) return null
  const img =
    doc.meta.image && typeof doc.meta.image === 'object' && doc.meta.image.url
      ? doc.meta.image.url
      : null
  return {
    title: doc.meta.title,
    description: doc.meta.description,
    imageUrl: img,
    noindex: doc.meta.noindex,
  }
}

export async function getEmirates(isDraft = false): Promise<EmirateItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'emirates',
    where: publishedWhere(isDraft),
    sort: 'sortOrder',
    limit: 100,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map(mapEmirate)
}

export async function getEmirate(
  slug: string,
  isDraft = false,
): Promise<EmirateItem | undefined> {
  const items = await getEmirates(isDraft)
  return items.find((e) => e.slug === slug)
}

export async function getActivities(
  filter?: { emirate?: string },
  isDraft = false,
): Promise<ActivityItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'activities',
    where: publishedWhere(isDraft),
    sort: '_order',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs
    .map(mapActivity)
    .sort((a, b) => {
      if (a.featuredOnEmiratePage !== b.featuredOnEmiratePage) {
        return a.featuredOnEmiratePage ? -1 : 1
      }
      return 0
    })
  if (!filter?.emirate) return items
  return items.filter((a) => a.emirate === filter.emirate)
}

export async function getActivity(
  slug: string,
  isDraft = false,
): Promise<ActivityItem | undefined> {
  const items = await getActivities(undefined, isDraft)
  return items.find((a) => a.slug === slug)
}

export async function getDayTrips(
  filter?: { emirate?: string },
  isDraft = false,
): Promise<DayTripItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'dayTrips',
    where: publishedWhere(isDraft),
    sort: '_order',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs.map(mapDayTrip)
  if (!filter?.emirate) return items
  return items.filter((t) => t.emirate === filter.emirate)
}

export async function getDayTrip(
  slug: string,
  isDraft = false,
): Promise<DayTripItem | undefined> {
  const items = await getDayTrips(undefined, isDraft)
  return items.find((t) => t.slug === slug)
}

export async function getPackages(
  filter?: { emirateName?: string },
  isDraft = false,
): Promise<PackageItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'packages',
    where: publishedWhere(isDraft),
    sort: '_order',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs.map(mapPackage)
  if (!filter?.emirateName) return items
  return items.filter((p) => p.routeEmirates.includes(filter.emirateName!))
}

export async function getPackage(
  slug: string,
  isDraft = false,
): Promise<PackageItem | undefined> {
  const items = await getPackages(undefined, isDraft)
  return items.find((p) => p.slug === slug)
}

export async function getTickets(
  filter?: { emirateName?: string },
  isDraft = false,
): Promise<TicketItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'tickets',
    where: publishedWhere(isDraft),
    sort: '_order',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs.map(mapTicket)
  if (!filter?.emirateName) return items
  return items.filter((t) => t.emirate === filter.emirateName)
}

export async function getTicket(
  slug: string,
  isDraft = false,
): Promise<TicketItem | undefined> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'tickets',
    where: publishedWhere(isDraft, { slug: { equals: slug } }),
    limit: 1,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const doc = res.docs[0]
  return doc ? mapTicket(doc) : undefined
}

export async function getAdventures(
  filter?: { emirate?: string },
  isDraft = false,
): Promise<AdventureItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'adventures',
    where: publishedWhere(isDraft),
    sort: 'sortOrder',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs.map(mapAdventure)
  if (!filter?.emirate) return items
  return items.filter((a) => a.emirate === filter.emirate)
}

export async function getHolidayStyles(isDraft = false): Promise<HolidayStyleItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'holidayStyles',
    where: publishedWhere(isDraft),
    sort: 'sortOrder',
    limit: 100,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map(mapHolidayStyle)
}

export async function getHolidayStyle(
  slug: string,
  isDraft = false,
): Promise<HolidayStyleItem | undefined> {
  const items = await getHolidayStyles(isDraft)
  return items.find((s) => s.slug === slug)
}

export async function getDestinations(
  filter?: { styleSlug?: string },
  isDraft = false,
): Promise<DestinationItem[]> {
  const payload = await getPayload({ config })
  if (filter?.styleSlug) {
    const styleRes = await payload.find({
      collection: 'holidayStyles',
      where: publishedWhere(isDraft, { slug: { equals: filter.styleSlug } }),
      limit: 1,
      depth: 2,
      draft: isDraft,
      overrideAccess: true,
    })
    const styleDoc = styleRes.docs[0]
    if (styleDoc) {
      const ordered = (styleDoc.destinations || []).filter(
        (d): d is Exclude<typeof d, number> => typeof d === 'object' && d !== null,
      )
      if (ordered.length > 0) {
        return ordered.map((d) => mapDestination(d, styleDoc.slug, styleDoc.title))
      }
    }
  }
  const res = await payload.find({
    collection: 'destinations',
    where: publishedWhere(isDraft),
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const mapped = res.docs.map((d) => mapDestination(d))
  if (!filter?.styleSlug) return mapped
  return mapped.filter((d) => d.styleSlug === filter.styleSlug)
}

export async function getDestinationForStyle(
  styleSlug: string,
  destSlug: string,
  isDraft = false,
): Promise<{ style: HolidayStyleItem; destination: DestinationItem } | undefined> {
  const payload = await getPayload({ config })
  const styleRes = await payload.find({
    collection: 'holidayStyles',
    where: publishedWhere(isDraft, { slug: { equals: styleSlug } }),
    limit: 1,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const styleDoc = styleRes.docs[0]
  if (!styleDoc) return undefined
  const match = (styleDoc.destinations || []).find(
    (d): d is Exclude<typeof d, number> =>
      typeof d === 'object' &&
      d !== null &&
      d.slug === destSlug &&
      (isDraft || !('_status' in d) || d._status === 'published'),
  )
  if (!match) return undefined
  return {
    style: mapHolidayStyle(styleDoc),
    destination: mapDestination(match, styleDoc.slug, styleDoc.title),
  }
}

export async function getB2BServices(isDraft = false): Promise<B2BServiceItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'b2bServices',
    where: publishedWhere(isDraft),
    sort: 'sortOrder',
    limit: 100,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map(mapB2BService)
}

export async function getB2BService(
  slug: string,
  isDraft = false,
): Promise<B2BServiceItem | undefined> {
  const items = await getB2BServices(isDraft)
  return items.find((s) => s.slug === slug)
}

export async function getGuides(limit?: number, isDraft = false): Promise<GuideItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'guides',
    where: publishedWhere(isDraft),
    sort: '-publishedDate',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  const items = res.docs.map(mapGuide)
  return typeof limit === 'number' ? items.slice(0, limit) : items
}

export async function getGuide(
  slug: string,
  isDraft = false,
): Promise<GuideItem | undefined> {
  const items = await getGuides(undefined, isDraft)
  return items.find((g) => g.slug === slug)
}

export async function getBlogPosts(isDraft = false): Promise<BlogPostItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'blogPosts',
    where: publishedWhere(isDraft),
    sort: '-publishedDate',
    limit: 200,
    depth: 2,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs
    .map(mapBlogPost)
    .filter((p) => !isPlaceholderText(p.title) && !isPlaceholderText(p.summary))
}

export async function getBlogPost(
  slug: string,
  isDraft = false,
): Promise<BlogPostItem | undefined> {
  const items = await getBlogPosts(isDraft)
  return items.find((p) => p.slug === slug)
}

export async function getFAQGroups(isDraft = false): Promise<FAQGroupItem[]> {
  const payload = await getPayload({ config })
  const linkedCollections = ['emirates', 'packages', 'tickets', 'activities', 'dayTrips'] as const
  const [res, ...linkedResults] = await Promise.all([
    payload.find({
      collection: 'faqs',
      where: publishedWhere(isDraft),
      sort: 'sortOrder',
      limit: 200,
      depth: 1,
      draft: isDraft,
      overrideAccess: true,
    }),
    ...linkedCollections.map((collection) =>
      payload.find({
        collection,
        limit: 500,
        depth: 0,
        draft: isDraft,
        select: { faqs: true },
        overrideAccess: true,
      }),
    ),
  ])

  const linkedFaqIds = new Set<string>()
  for (const result of linkedResults) {
    for (const doc of result.docs) {
      const faqs = (doc as { faqs?: Array<number | string | { id: number | string }> }).faqs
      if (!Array.isArray(faqs)) continue
      for (const item of faqs) {
        const id = typeof item === 'object' && item !== null ? item.id : item
        if (id !== undefined && id !== null) linkedFaqIds.add(String(id))
      }
    }
  }

  const generalDocs = res.docs.filter((doc) => !linkedFaqIds.has(String(doc.id)))
  return mapFaqGroups(generalDocs)
}

export async function getPartners(isDraft = false): Promise<PartnerItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'partners',
    where: publishedWhere(isDraft),
    limit: 200,
    depth: 1,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map(mapPartner)
}

export async function getHomepagePartners(
  isDraft = false,
): Promise<Array<{ id: string; label: string; logoUrl?: string; logoAlt?: string; website?: string }>> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'partners',
    where: publishedWhere(isDraft, { showOnHomepage: { equals: true } }),
    limit: 20,
    depth: 1,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map((p) => {
    const mapped = mapPartner(p)
    return {
      id: mapped.id,
      label: mapped.name,
      logoUrl: mapped.logo?.url || undefined,
      logoAlt: mapped.logo?.alt || mapped.name,
      website: mapped.website,
    }
  })
}

export async function getTestimonials(isDraft = false): Promise<TestimonialItem[]> {
  const payload = await getPayload({ config })
  const res = await payload.find({
    collection: 'testimonials',
    where: publishedWhere(isDraft),
    sort: '_order',
    limit: 100,
    depth: 1,
    draft: isDraft,
    overrideAccess: true,
  })
  return res.docs.map(mapTestimonial)
}
