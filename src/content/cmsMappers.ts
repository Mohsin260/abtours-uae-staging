import type { FAQItem, MediaAsset } from '@/components/types'
import { isPlaceholderText } from '@/lib/placeholder'
import type {
  Activity,
  Adventure,
  B2BService,
  BlogPost,
  DayTrip,
  Destination,
  Emirate,
  Faq,
  Guide,
  HolidayStyle,
  Media,
  Package,
  Partner,
  Testimonial,
  Ticket,
} from '@/payload-types'
import type {
  ActivityItem,
  AdventureItem,
  B2BServiceItem,
  BlogPostItem,
  DayTripItem,
  DestinationItem,
  EmirateItem,
  ExtraSectionBlock,
  FAQGroupItem,
  GuideItem,
  HolidayStyleItem,
  PackageItem,
  PartnerItem,
  PriceInfo,
  SectionControlItem,
  TestimonialItem,
  TicketItem,
} from './types'

const FALLBACK_IMAGE: MediaAsset = {
  url: '/images/placeholders/uae-landscape.jpg',
  alt: 'AB Tours UAE',
  width: 1600,
  height: 1200,
}

interface LexicalNode {
  text?: unknown
  children?: unknown
  [k: string]: unknown
}

interface LexicalRoot {
  root?: {
    children?: LexicalNode[]
  }
  [k: string]: unknown
}

function collectNodeText(node: LexicalNode): string {
  if (typeof node.text === 'string') return node.text
  if (Array.isArray(node.children)) {
    return node.children
      .filter((child): child is LexicalNode => typeof child === 'object' && child !== null)
      .map(collectNodeText)
      .join('')
  }
  return ''
}

export function lexicalToParagraphs(value: LexicalRoot | null | undefined): string[] {
  const children = value?.root?.children
  if (!Array.isArray(children)) return []
  return children.map(collectNodeText).map((s) => s.trim()).filter(Boolean)
}

export function lexicalToPlainText(value: LexicalRoot | null | undefined): string {
  return lexicalToParagraphs(value).join(' ')
}

export function mediaToAsset(
  media: number | Media | null | undefined,
  fallbackAlt = 'AB Tours UAE',
): MediaAsset {
  if (media && typeof media === 'object' && media.url) {
    return {
      url: media.url,
      alt: media.alt || fallbackAlt,
      width: media.width ?? undefined,
      height: media.height ?? undefined,
    }
  }
  return { ...FALLBACK_IMAGE, alt: fallbackAlt }
}

export function mediaToUrl(media: number | Media | null | undefined): string | undefined {
  if (media && typeof media === 'object' && media.url) {
    return media.url
  }
  return undefined
}

export function mapPrice(price: {
  priceType: 'from' | 'onRequest'
  amountAED?: number | null
  priceNote?: string | null
}): PriceInfo {
  return {
    priceType: price.priceType === 'from' ? 'from_aed' : 'on_request',
    amountAED: price.amountAED ?? undefined,
    unit: price.priceNote ?? undefined,
  }
}

function formatPriceLabel(price: PriceInfo): string {
  if (price.priceType === 'from_aed' && typeof price.amountAED === 'number') {
    return price.unit ? `From AED ${price.amountAED} ${price.unit}` : `From AED ${price.amountAED}`
  }
  return price.unit ? `Price on request · ${price.unit}` : 'Price on request'
}

export function mapFaq(faq: number | Faq): FAQItem | null {
  if (!faq || typeof faq !== 'object') return null
  const answer = lexicalToPlainText(faq.answer)
  if (isPlaceholderText(answer)) return null
  return {
    question: faq.question,
    answer,
  }
}

export function mapSectionControls(
  controls: Record<string, unknown> | null | undefined,
): Record<string, SectionControlItem> | undefined {
  if (!controls || typeof controls !== 'object') return undefined
  const out: Record<string, SectionControlItem> = {}
  for (const [key, val] of Object.entries(controls)) {
    if (val && typeof val === 'object') {
      const v = val as { hidden?: boolean | null; heading?: string | null; intro?: string | null }
      out[key] = {
        hidden: Boolean(v.hidden),
        heading: v.heading || undefined,
        intro: v.intro || undefined,
      }
    }
  }
  return Object.keys(out).length > 0 ? out : undefined
}

export function mapExtraSections(sections: unknown): ExtraSectionBlock[] | undefined {
  if (!Array.isArray(sections) || sections.length === 0) return undefined
  return sections.filter(
    (s): s is ExtraSectionBlock =>
      typeof s === 'object' && s !== null && typeof (s as { blockType?: unknown }).blockType === 'string',
  )
}

export function mapEmirate(doc: Emirate): EmirateItem {
  const cover = mediaToAsset(doc.coverImage, doc.name)
  const card = doc.cardImage ? mediaToAsset(doc.cardImage, doc.name) : cover
  const storyImg = doc.storyImage ? mediaToAsset(doc.storyImage, doc.name) : card
  return {
    slug: doc.slug,
    name: doc.name,
    tagline: doc.intro,
    heroImage: cover,
    secondaryImage: storyImg,
    videoUrl: mediaToUrl(doc.coverVideo),
    storyHeading: doc.storyHeading || undefined,
    storyParagraphs: lexicalToParagraphs(doc.story),
    bestTime: doc.bestTime || '',
    bestTimeDetails: doc.bestTimeDetails || undefined,
    gettingThere: doc.gettingThere || '',
    gettingThereDetails: doc.gettingThereDetails || undefined,
    visaNote: doc.visaNote || '',
    visaNoteDetails: doc.visaNoteDetails || undefined,
    transfersNote: doc.transfers || '',
    transfersDetails: doc.transfersDetails || undefined,
    faqs: (doc.faqs || []).map(mapFaq).filter((f): f is FAQItem => f !== null),
    enquiryBandHeading: doc.enquiryBandHeading || undefined,
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapDayTrip(doc: DayTrip): DayTripItem {
  const emirateObj = typeof doc.emirate === 'object' && doc.emirate ? doc.emirate : null
  const emirateSlug = emirateObj?.slug || ''
  const emirateName = emirateObj?.name || ''
  const price = mapPrice(doc.price)
  return {
    slug: doc.slug,
    title: doc.title,
    emirate: emirateSlug,
    emirateName,
    shortDescription: doc.shortDescription,
    availabilityLabel: doc.durationAndTransport || 'Private or small group',
    cardImage: mediaToAsset(doc.cardImage, doc.title),
    durationAndTransport: doc.durationAndTransport || '',
    pickupNote: doc.pickup || '',
    price,
    highlights: (doc.highlights || []).map((h) => h.text),
    included: (doc.included || []).map((i) => i.text),
    gallery: (doc.gallery || []).map((g) => mediaToAsset(g.image, doc.title)),
    faqs: (doc.faqs || []).map(mapFaq).filter((f): f is FAQItem => f !== null),
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapActivity(doc: Activity): ActivityItem {
  const emirateObj = typeof doc.emirate === 'object' && doc.emirate ? doc.emirate : null
  const emirateSlug = emirateObj?.slug || ''
  const emirateName = emirateObj?.name || ''
  const price = mapPrice(doc.price)
  return {
    slug: doc.slug,
    title: doc.title,
    emirate: emirateSlug,
    emirateName,
    category: doc.category || undefined,
    shortDescription: doc.shortDescription || '',
    cardImage: mediaToAsset(doc.cardImage, doc.title),
    durationAndTransport: doc.duration || '',
    pickupNote: doc.pickup || '',
    price,
    highlights: (doc.highlights || []).map((h) => h.text),
    included: (doc.included || []).map((i) => i.text),
    ticketTypes: (doc.ticketTypes || []).map((t) => ({
      name: t.name,
      description: t.description || undefined,
    })),
    goodToKnow: (doc.goodToKnow || []).map((g) => g.text),
    gallery: (doc.gallery || []).map((g) => mediaToAsset(g.image, doc.title)),
    faqs: (doc.faqs || []).map(mapFaq).filter((f): f is FAQItem => f !== null),
    sortOrder: typeof doc.sortOrder === 'number' ? doc.sortOrder : 0,
    featuredOnEmiratePage: Boolean(doc.featuredOnEmiratePage),
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapPackage(doc: Package): PackageItem {
  const routeEmirateNames = (doc.route || [])
    .map((r) => (typeof r === 'object' && r ? r.name : null))
    .filter((n): n is string => Boolean(n))
  const extraStops = doc.extraStops || []
  const extraStopNames = extraStops
    .map((s) => s?.name)
    .filter((n): n is string => Boolean(n))
  const extraStopEmirateNames = extraStops
    .map((s) => (typeof s?.emirate === 'object' && s.emirate ? s.emirate.name : null))
    .filter((n): n is string => Boolean(n))
  const route = [...routeEmirateNames, ...extraStopNames]
  const routeEmirates = Array.from(new Set([...routeEmirateNames, ...extraStopEmirateNames]))
  const pdfObj = typeof doc.itineraryPdf === 'object' && doc.itineraryPdf ? doc.itineraryPdf : null
  return {
    slug: doc.slug,
    title: doc.title,
    days: doc.days,
    style: doc.style,
    cardImage: mediaToAsset(doc.mainImage, doc.title),
    route,
    routeEmirates,
    intro: doc.intro,
    summary: doc.summary || doc.intro,
    price: mapPrice(doc.price),
    itinerary: (doc.itinerary || []).map((d) => ({
      place: d.place,
      title: d.title,
      text: d.text,
      image: d.image ? mediaToAsset(d.image, d.title) : undefined,
    })),
    included: (doc.included || []).map((i) => i.text),
    shapedAroundYou: (doc.shapedAroundYou || []).map((s) => s.text),
    faqs: (doc.faqs || []).map(mapFaq).filter((f): f is FAQItem => f !== null),
    pdfLabel: pdfObj?.filename || undefined,
    pdfUrl: pdfObj?.url || undefined,
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapTicket(doc: Ticket): TicketItem {
  const emirateObj = typeof doc.emirate === 'object' && doc.emirate ? doc.emirate : null
  const price = mapPrice(doc.price)
  return {
    slug: doc.slug,
    title: doc.name,
    emirate: emirateObj?.name || '',
    emirateSlug: emirateObj?.slug || '',
    cardImage: mediaToAsset(doc.image, doc.name),
    metaLabel: formatPriceLabel(price),
    price,
    whatsIncluded: (doc.whatsIncluded || []).map((w) => w.text),
    ticketTypes: (doc.ticketTypes || []).map((t) => ({
      name: t.name,
      description: t.description || undefined,
    })),
    faqs: (doc.faqs || []).map(mapFaq).filter((f): f is FAQItem => f !== null),
  }
}

export function mapAdventure(doc: Adventure): AdventureItem {
  const emirateObj = typeof doc.emirate === 'object' && doc.emirate ? doc.emirate : null
  const slug = doc.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
  const activityObj =
    typeof doc.activity === 'object' && doc.activity && 'slug' in doc.activity
      ? doc.activity
      : null
  return {
    slug,
    title: doc.title,
    emirate: emirateObj?.slug || '',
    emirateName: emirateObj?.name || '',
    badge: doc.badge,
    shortDescription: doc.description,
    cardImage: mediaToAsset(doc.portraitImage, doc.title),
    videoUrl: mediaToUrl(doc.hoverVideo),
    activityHref: activityObj?.slug
      ? `/uae-experiences/activities/${activityObj.slug}`
      : undefined,
  }
}

export function mapHolidayStyle(doc: HolidayStyle): HolidayStyleItem {
  return {
    slug: doc.slug,
    title: doc.title,
    variant: doc.variant,
    shortLine: doc.cardNote || doc.intro,
    lead: doc.intro,
    cardNote: doc.cardNote || '',
    heroImage: mediaToAsset(doc.coverImage, doc.title),
    disclaimerNote: 'Tailored around your dates, departure airport and passport requirements.',
    bespokeSteps: (doc.bespokeSteps || []).map((s) => ({ name: s.name, line: s.line })),
    showFilters: doc.showFilters ?? true,
    enquiryBandHeading: doc.enquiryBandHeading || undefined,
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapDestination(
  doc: Destination,
  styleSlug = '',
  styleTitle = '',
): DestinationItem {
  const joinedStyle = doc.holidayStyles?.docs?.find(
    (s): s is HolidayStyle => typeof s === 'object' && s !== null,
  )
  const resolvedSlug = styleSlug || joinedStyle?.slug || ''
  const resolvedTitle = styleTitle || joinedStyle?.title || ''
  const price = mapPrice(doc.price)
  const hasPrice =
    (doc.price?.priceType === 'from' && typeof doc.price?.amountAED === 'number') ||
    Boolean(doc.price?.priceNote)
  return {
    slug: doc.slug,
    name: doc.name,
    styleSlug: resolvedSlug,
    styleTitle: resolvedTitle,
    cardImage: mediaToAsset(doc.image, doc.name),
    cardNote: doc.bestSeason || formatPriceLabel(price),
    shortDescription: doc.shortDescription || '',
    days: (doc.days || []).map((d) => ({
      title: d.title,
      details: d.details,
      image: d.image ? mediaToAsset(d.image, d.title) : undefined,
    })),
    importantNotes: doc.importantNotes?.trim() || undefined,
    included: (doc.included || []).map((i) => i.text),
    bestSeason: doc.bestSeason || undefined,
    tripLength: doc.tripLength || undefined,
    region: doc.region || undefined,
    visaNote: doc.visaNote || undefined,
    price,
    hasPrice,
    gallery: (doc.gallery || []).map((g) => mediaToAsset(g.image, doc.name)),
  }
}

export function mapB2BService(doc: B2BService): B2BServiceItem {
  const cover = mediaToAsset(doc.coverImage, doc.title)
  const secondary = doc.sectionImage ? mediaToAsset(doc.sectionImage, doc.title) : cover
  return {
    slug: doc.slug,
    title: doc.title,
    shortLine: doc.rowLine || doc.intro,
    lead: doc.intro,
    heroImage: cover,
    secondaryImage: secondary,
    description: lexicalToPlainText(doc.serviceDescription),
    whatWeHandle: (doc.whatWeHandle || []).map((w) => w.text),
    externalLinkLabel: doc.externalLink?.label || undefined,
    externalLinkHref: doc.externalLink?.url || undefined,
    enquiryBandHeading: doc.enquiryBandHeading || undefined,
    sectionControls: mapSectionControls(doc.sectionControls as Record<string, unknown> | undefined),
    extraSections: mapExtraSections(doc.extraSections),
  }
}

export function mapGuide(doc: Guide): GuideItem {
  const relatedLinks = (doc.relatedItems || [])
    .map((rel) => {
      if (!rel || typeof rel.value !== 'object' || !rel.value) return null
      if (rel.relationTo === 'emirates') {
        return {
          title: rel.value.name,
          href: `/uae-experiences/${rel.value.slug}`,
          tag: 'Emirate',
          image: mediaToAsset(rel.value.cardImage || rel.value.coverImage, rel.value.name),
        }
      }
      if (rel.relationTo === 'dayTrips') {
        return {
          title: rel.value.title,
          href: `/uae-experiences/day-trips/${rel.value.slug}`,
          tag: 'Day Trip',
          image: mediaToAsset(rel.value.cardImage, rel.value.title),
        }
      }
      if (rel.relationTo === 'packages') {
        return {
          title: rel.value.title,
          href: `/uae-experiences/uae-packages/${rel.value.slug}`,
          tag: `${rel.value.days} days`,
          image: mediaToAsset(rel.value.mainImage, rel.value.title),
        }
      }
      if (rel.relationTo === 'destinations') {
        const joined = rel.value.holidayStyles?.docs?.find(
          (s): s is HolidayStyle => typeof s === 'object' && s !== null,
        )
        return {
          title: rel.value.name,
          href: joined ? `/international-holidays/${joined.slug}` : '/international-holidays',
          tag: joined?.title || 'Destination',
          image: mediaToAsset(rel.value.image, rel.value.name),
        }
      }
      return null
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  return {
    slug: doc.slug,
    title: doc.title,
    tag: doc.tag,
    cardImage: mediaToAsset(doc.coverImage, doc.title),
    intro: doc.intro,
    body: doc.body,
    bodyParagraphs: lexicalToParagraphs(doc.body),
    relatedLinks: relatedLinks.length > 0 ? relatedLinks : undefined,
  }
}

export function mapBlogPost(doc: BlogPost): BlogPostItem {
  return {
    slug: doc.slug,
    title: doc.title,
    date: doc.publishedDate
      ? new Date(doc.publishedDate).toLocaleDateString('en-GB', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : '',
    category: doc.category,
    summary: doc.summary,
    cardImage: mediaToAsset(doc.coverImage, doc.title),
    body: doc.body,
    bodyParagraphs: lexicalToParagraphs(doc.body),
  }
}

export function mapFaqGroups(docs: Faq[]): FAQGroupItem[] {
  const groups: Record<Faq['group'], FAQGroupItem> = {
    'UAE experiences': { groupKey: 'uae', groupTitle: 'UAE experiences', items: [] },
    'International holidays': {
      groupKey: 'international',
      groupTitle: 'International holidays',
      items: [],
    },
    'B2B & corporate': { groupKey: 'b2b', groupTitle: 'B2B & corporate', items: [] },
  }
  for (const doc of docs) {
    const answer = lexicalToPlainText(doc.answer)
    if (isPlaceholderText(answer)) continue
    const bucket = groups[doc.group]
    if (bucket) {
      bucket.items.push({
        question: doc.question,
        answer,
      })
    }
  }
  return Object.values(groups).filter((g) => g.items.length > 0)
}

export function mapPartner(doc: Partner): PartnerItem {
  return {
    id: String(doc.id),
    name: doc.name,
    category: doc.group,
    showOnHomepage: Boolean(doc.showOnHomepage),
    logo: doc.logo ? mediaToAsset(doc.logo, doc.name) : undefined,
    website: doc.website || undefined,
  }
}

export function mapTestimonial(doc: Testimonial): TestimonialItem {
  return {
    id: String(doc.id),
    quote: doc.quote,
    author: doc.name,
    locationOrCompany: doc.countryOrCompany,
  }
}
