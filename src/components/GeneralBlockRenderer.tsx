import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { AdventuresRail } from '@/components/AdventuresRail'
import { ArrowIcon } from '@/components/ArrowIcon'
import {
  ConsultationForm,
  PartnerEnquiryForm,
  ThreeStepQuoteForm,
} from '@/components/ContactForms'
import { EnquiryBand } from '@/components/EnquiryBand'
import {
  FilterableListing,
  type FilterableItemMeta,
  type FilterGroup,
} from '@/components/FilterableListing'
import { Ornament } from '@/components/Ornament'
import { PackageRows } from '@/components/PackageRows'
import { PageHero } from '@/components/PageHero'
import { PlainHero } from '@/components/PlainHero'
import { RichTextBody } from '@/components/RichTextBody'
import { PriceTagIcon } from '@/components/PriceTagIcon'
import { PriceDisplay } from '@/components/PriceDisplay'
import { PartnersStripBlock } from '@/components/blocks/PartnersStripBlock'
import {
  buildActivityFilters,
  buildDayTripFilters,
  buildDestinationFilters,
  buildPackageFilters,
  buildTicketFilters,
} from '@/lib/listingFilters'
import type { MediaAsset } from '@/components/types'
import type {
  ActivityItem,
  AdventureItem,
  BlogPostItem,
  DayTripItem,
  DestinationItem,
  FAQGroupItem,
  GuideItem,
  PackageItem,
  PartnerItem,
  PriceInfo,
  SiteData,
  TestimonialItem,
  TicketItem,
} from '@/content/types'

export interface GeneralBlockContextData {
  activities?: ActivityItem[]
  searchEmirate?: string
  dayTrips: DayTripItem[]
  packages: PackageItem[]
  tickets: TicketItem[]
  guides: GuideItem[]
  destinations: DestinationItem[]
  adventures: AdventureItem[]
  partners: PartnerItem[]
  testimonials: TestimonialItem[]
  blogPosts: BlogPostItem[]
  faqGroups: FAQGroupItem[]
  siteData: SiteData
}

interface MediaDocLike {
  url?: string | null
  alt?: string | null
}

function toMedia(val: unknown, fallbackAlt = ''): MediaAsset {
  if (val && typeof val === 'object' && 'url' in val && typeof (val as MediaDocLike).url === 'string') {
    const m = val as MediaDocLike
    return { url: m.url!, alt: m.alt || fallbackAlt }
  }
  return {
    url: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1600&q=78&auto=format&fit=crop',
    alt: fallbackAlt,
  }
}

function resolveLink(link: Record<string, unknown> | null | undefined, fallback = '#'): string {
  if (!link) return fallback
  if (link.type === 'external' && typeof link.url === 'string' && link.url) return link.url
  if (typeof link.internalPath === 'string' && link.internalPath) return link.internalPath
  const ref = link.reference as { value?: { slug?: string } } | undefined
  if (ref?.value?.slug) return `/${ref.value.slug}`
  return fallback
}

function extractPlainParagraphs(richText: unknown): string[] {
  if (!richText || typeof richText !== 'object') return []
  const root = (richText as { root?: { children?: Array<{ children?: Array<{ text?: string }> }> } }).root
  if (!root?.children) return []
  return root.children
    .map((node) => (node.children || []).map((c) => c.text || '').join(''))
    .filter((line) => line.trim().length > 0)
}

export function GeneralBlockRenderer({
  block,
  data,
}: {
  block: Record<string, unknown> & {
    blockType: string
    settings?: { hidden?: boolean; anchorId?: string; theme?: string }
  }
  data: GeneralBlockContextData
}) {
  if (block.settings?.hidden) return null

  const anchorId = block.settings?.anchorId || undefined
  const wrapWithAnchor = (node: React.ReactNode) =>
    anchorId ? <div id={anchorId}>{node}</div> : <>{node}</>

  switch (block.blockType) {
    case 'pageHero': {
      const buttons = Array.isArray(block.buttons) ? block.buttons : []
      return wrapWithAnchor(
        <PageHero
          image={toMedia(block.image, String(block.title || ''))}
          videoUrl={
            block.video && typeof block.video === 'object' && 'url' in block.video
              ? String((block.video as MediaDocLike).url || '')
              : undefined
          }
          eyebrow={typeof block.eyebrow === 'string' ? block.eyebrow : undefined}
          title={String(block.title || '')}
          lead={typeof block.lead === 'string' ? block.lead : undefined}
          ctas={buttons.map((b: Record<string, unknown>) => ({
            label: String(b.label || ''),
            href: resolveLink(b.link as Record<string, unknown> | undefined),
            quoteItem: typeof b.quoteItem === 'string' && b.quoteItem ? b.quoteItem : undefined,
            variant: (b.variant as 'green' | 'sun' | 'ghost' | 'line') || 'green',
          }))}
        />,
      )
    }

    case 'plainHero':
      return wrapWithAnchor(
        <PlainHero
          eyebrow={typeof block.eyebrow === 'string' ? block.eyebrow : undefined}
          title={String(block.title || '')}
          lead={typeof block.lead === 'string' ? block.lead : undefined}
        />,
      )

    case 'linkCards': {
      const cards = Array.isArray(block.cards) ? block.cards : []
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            {block.heading ? (
              <div className="head rv">
                <div>
                  {typeof block.eyebrow === 'string' ? (
                    <span className="eyebrow">{block.eyebrow}</span>
                  ) : null}
                  <h2>{String(block.heading)}</h2>
                </div>
              </div>
            ) : null}
            <div className="cards">
              {cards.map((c: Record<string, unknown>, idx: number) => (
                <Link
                  key={idx}
                  className="box rv"
                  href={resolveLink(c.link as Record<string, unknown> | undefined)}
                >
                  {typeof c.eyebrow === 'string' ? (
                    <span className="eyebrow">{c.eyebrow}</span>
                  ) : null}
                  <h3>{String(c.title || '')}</h3>
                  {typeof c.description === 'string' ? <p>{c.description}</p> : null}
                  <span className="link" style={{ marginTop: 'auto' }}>
                    Explore <ArrowIcon />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>,
      )
    }

    case 'cardGrid': {
      const source = String(block.source || 'dayTrips')
      const emirateFilter =
        block.emirateFilter &&
        typeof block.emirateFilter === 'object' &&
        'slug' in block.emirateFilter
          ? String((block.emirateFilter as { slug?: string }).slug || '')
          : ''
      const emirateFilterName =
        block.emirateFilter &&
        typeof block.emirateFilter === 'object' &&
        'name' in block.emirateFilter
          ? String((block.emirateFilter as { name?: string }).name || '')
          : ''

      const showFilters = block.showFilters !== false
      const rawActivities = (data.activities || []).filter(
        (a) => !emirateFilter || a.emirate === emirateFilter,
      )
      const filteredActivities =
        rawActivities.length <= 6 && !emirateFilter && data.searchEmirate
          ? rawActivities.filter((a) => a.emirate === data.searchEmirate)
          : rawActivities
      const filteredDayTrips = data.dayTrips.filter(
        (t) => !emirateFilter || t.emirate === emirateFilter,
      )
      const filteredTickets = data.tickets.filter(
        (t) => !emirateFilterName || t.emirate === emirateFilterName,
      )

      let filterData: { groups: FilterGroup[]; meta: FilterableItemMeta[] } = {
        groups: [],
        meta: [],
      }
      if (source === 'activities') {
        filterData = buildActivityFilters(filteredActivities)
      } else if (source === 'dayTrips') {
        filterData = buildDayTripFilters(filteredDayTrips)
      } else if (source === 'tickets') {
        filterData = buildTicketFilters(filteredTickets)
      } else if (source === 'destinations') {
        filterData = buildDestinationFilters(data.destinations)
      }

      const items: Array<{
        title: string
        tag: string
        meta: React.ReactNode
        text: string
        price?: PriceInfo
        showSeeDetails?: boolean
        image: MediaAsset
        href: string
        quote?: string
      }> =
        source === 'activities'
          ? filteredActivities.map((a) => ({
              title: a.title,
              tag: 'Activity',
              meta: a.emirateName,
              text: '',
              price: a.price,
              showSeeDetails: true,
              image: a.cardImage,
              href: `/uae-experiences/activities/${a.slug}`,
              quote: `Activity: ${a.title}`,
            }))
          : source === 'tickets'
            ? filteredTickets.map((t) => ({
                title: t.title,
                tag: 'Tickets',
                meta: t.emirate,
                text: '',
                price: t.price || { priceType: 'on_request' },
                showSeeDetails: true,
                image: t.cardImage,
                href: `/uae-experiences/attraction-tickets/${t.slug}`,
                quote: `Tickets: ${t.title}`,
              }))
            : source === 'guides'
              ? data.guides.map((g) => ({
                  title: g.title,
                  tag: g.tag,
                  meta: '',
                  text: g.intro,
                  image: g.cardImage,
                  href: `/resources/travel-guides/${g.slug}`,
                  quote: undefined,
                }))
              : source === 'destinations'
                ? data.destinations.map((d) => ({
                    title: d.name,
                    tag: d.styleTitle,
                    meta:
                      d.hasPrice && d.price ? (
                        <PriceDisplay price={d.price} />
                      ) : (
                        d.cardNote
                      ),
                    text: d.shortDescription,
                    image: d.cardImage,
                    href: d.styleSlug
                      ? `/international-holidays/${d.styleSlug}/${d.slug}`
                      : '',
                    quote: `${d.styleTitle}: ${d.name}`,
                  }))
                : filteredDayTrips.map((t) => ({
                    title: t.title,
                    tag: t.emirateName,
                    meta: (
                      <>
                        {t.durationAndTransport ? `${t.durationAndTransport} · ` : ''}
                        <PriceDisplay price={t.price} />
                      </>
                    ),
                    text: t.shortDescription,
                    image: t.cardImage,
                    href: `/uae-experiences/day-trips/${t.slug}`,
                    quote: `Day trip: ${t.title}`,
                  }))

      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            {block.heading ? (
              <div className="head rv">
                <div>
                  {typeof block.eyebrow === 'string' ? (
                    <span className="eyebrow">{block.eyebrow}</span>
                  ) : null}
                  <h2>{String(block.heading)}</h2>
                </div>
              </div>
            ) : null}
            <FilterableListing
              layout="cards"
              groups={filterData.groups}
              items={filterData.meta}
              showFilters={showFilters}
            >
              {items.map((item, idx) => {
                const imgBox = (
                  <div className="ph wide" style={{ position: 'relative' }}>
                    <Image
                      src={item.image.url}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                      style={{ objectFit: 'cover' }}
                    />
                    {item.tag ? <span className="tag">{item.tag}</span> : null}
                  </div>
                )
                return (
                  <div key={idx} className="card rv">
                    {item.href ? (
                      <Link href={item.href} style={{ display: 'contents' }}>
                        {imgBox}
                      </Link>
                    ) : (
                      imgBox
                    )}
                    {item.meta ? <span className="meta">{item.meta}</span> : null}
                    <h3>
                      {item.href ? (
                        <Link href={item.href} style={{ textDecoration: 'none' }}>
                          {item.title}
                        </Link>
                      ) : (
                        item.title
                      )}
                    </h3>
                    {item.text ? <p>{item.text}</p> : null}
                    {item.price ? (
                      <p className="c7price">
                        <PriceTagIcon />
                        <PriceDisplay price={item.price} />
                      </p>
                    ) : null}
                    {item.quote || (item.showSeeDetails && item.href) ? (
                      <div className="actions">
                        {item.showSeeDetails && item.href ? (
                          <Link className="link" href={item.href}>
                            See details <ArrowIcon />
                          </Link>
                        ) : null}
                        {item.quote ? (
                          <button type="button" className="link" data-quote={item.quote}>
                            Request a quote <ArrowIcon />
                          </button>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                )
              })}
            </FilterableListing>
            {typeof block.noteBelow === 'string' && block.noteBelow ? (
              <p className="rv" style={{ color: 'var(--muted)', marginTop: '40px' }}>
                {block.noteBelow}
              </p>
            ) : null}
          </div>
        </section>,
      )
    }

    case 'packageRows': {
      const pkgFilters = buildPackageFilters(data.packages)
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            {block.heading ? (
              <div className="head rv">
                <h2>{String(block.heading)}</h2>
              </div>
            ) : null}
            <FilterableListing
              layout="rows"
              groups={pkgFilters.groups}
              items={pkgFilters.meta}
              showFilters={block.showFilters !== false}
            >
              <PackageRows packages={data.packages} />
            </FilterableListing>
          </div>
        </section>,
      )
    }

    case 'editorialTextImage': {
      const paragraphs = extractPlainParagraphs(block.body)
      const listItems = Array.isArray(block.list) ? block.list : []
      const media = toMedia(block.image, String(block.heading || ''))
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap editorial">
            <div className="rv">
              <Ornament />
              <h2>{String(block.heading || '')}</h2>
              {paragraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {listItems.length > 0 ? (
                <ul>
                  {listItems.map((li: Record<string, unknown>, idx: number) => (
                    <li key={idx}>{String(li.text || '')}</li>
                  ))}
                </ul>
              ) : null}
              {typeof block.buttonLabel === 'string' && block.buttonLabel ? (
                <Link
                  className="btn btn-line"
                  href={resolveLink(block.buttonLink as Record<string, unknown> | undefined)}
                >
                  {block.buttonLabel}
                </Link>
              ) : null}
            </div>
            <div className="img rv" style={{ position: 'relative' }}>
              <Image
                src={media.url}
                alt={media.alt}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
        </section>,
      )
    }

    case 'steps': {
      const steps = Array.isArray(block.steps) ? block.steps : []
      return wrapWithAnchor(
        <section className="pad-s bg-sand" style={{ padding: '100px 0' }}>
          <div className="wrap">
            <div className="head rv">
              <h2>{String(block.heading || '')}</h2>
            </div>
            <div className="steps rv">
              {steps.map((s: Record<string, unknown>, idx: number) => (
                <div key={idx}>
                  <b>{String(s.name || '')}</b>
                  <span>{String(s.line || '')}</span>
                </div>
              ))}
            </div>
          </div>
        </section>,
      )
    }

    case 'keyFacts': {
      const rawFacts = Array.isArray(block.facts) ? block.facts : []
      const cd = data.siteData.contactDetails
      const isContactFacts = rawFacts.some(
        (f: Record<string, unknown>) =>
          String(f.label || '').toLowerCase() === 'office',
      )
      const hasHoursRow = rawFacts.some(
        (f: Record<string, unknown>) =>
          String(f.label || '').toLowerCase() === 'office hours',
      )
      const facts: Array<Record<string, unknown>> =
        isContactFacts && cd.officeHours && !hasHoursRow
          ? [...rawFacts, { label: 'Office hours', value: cd.officeHours }]
          : rawFacts

      return wrapWithAnchor(
        <section className="pad-s">
          <div className="wrap">
            <div className="facts rv">
              {facts.map((f: Record<string, unknown>, idx: number) => {
                const label = String(f.label || '')
                const isOffice = label.toLowerCase() === 'office'
                const value =
                  isContactFacts && isOffice && cd.office
                    ? cd.office
                    : String(f.value || '')
                return (
                  <div key={idx}>
                    <span>{label}</span>
                    <b>{value}</b>
                    {isContactFacts && isOffice && cd.mapLink ? (
                      <a
                        href={cd.mapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link"
                        style={{ marginTop: '8px', display: 'inline-flex' }}
                      >
                        View on map <ArrowIcon />
                      </a>
                    ) : null}
                  </div>
                )
              })}
            </div>
          </div>
        </section>,
      )
    }

    case 'numberedCards': {
      const cards = Array.isArray(block.cards) ? block.cards : []
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            <div className="cards">
              {cards.map((c: Record<string, unknown>, idx: number) => (
                <div key={idx} className="box rv">
                  <span className="ic">0{idx + 1}</span>
                  <h3>{String(c.title || '')}</h3>
                  <p>{String(c.description || '')}</p>
                </div>
              ))}
            </div>
          </div>
        </section>,
      )
    }

    case 'logoGrid': {
      const groups: Array<PartnerItem['category']> = [
        'Hotels & resorts',
        'Attractions',
        'Airlines & cruise lines',
      ]
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            {groups.map((g) => (
              <div key={g} className="rv" style={{ marginBottom: '50px' }}>
                <span className="eyebrow">{g}</span>
                <div className="logos">
                  {data.partners
                    .filter((p) => p.category === g)
                    .map((p) => {
                      const inner = p.logo?.url ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={p.logo.url} alt={p.logo.alt || p.name} loading="lazy" />
                      ) : (
                        p.name
                      )
                      return p.website ? (
                        <a
                          key={p.id}
                          href={p.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="logo-tile"
                          aria-label={p.name}
                        >
                          {inner}
                        </a>
                      ) : (
                        <span key={p.id} className="logo-tile">
                          {inner}
                        </span>
                      )
                    })}
                </div>
              </div>
            ))}
            {typeof block.buttonLabel === 'string' && block.buttonLabel ? (
              <Link
                className="btn btn-green"
                href={resolveLink(block.buttonLink as Record<string, unknown> | undefined)}
              >
                {block.buttonLabel} <ArrowIcon />
              </Link>
            ) : null}
          </div>
        </section>,
      )
    }

    case 'partnersStrip': {
      const selected = Array.isArray(block.partners)
        ? block.partners.filter(
            (p): p is { id: number; name: string; logo?: { url?: string; alt?: string } | number | null; website?: string | null } =>
              typeof p === 'object' && p !== null && 'name' in p,
          )
        : []
      const filterGroup = typeof block.filterGroup === 'string' ? block.filterGroup : 'homepage'
      const items =
        selected.length > 0
          ? selected.map((p) => {
              const logoObj = typeof p.logo === 'object' && p.logo ? p.logo : null
              return {
                id: String(p.id),
                label: p.name,
                logoUrl: logoObj?.url || undefined,
                logoAlt: logoObj?.alt || p.name,
                website: p.website || undefined,
              }
            })
          : data.partners
              .filter((p) =>
                filterGroup && filterGroup !== 'homepage'
                  ? p.category === filterGroup
                  : p.showOnHomepage,
              )
              .map((p) => ({
                id: p.id,
                label: p.name,
                logoUrl: p.logo?.url || undefined,
                logoAlt: p.logo?.alt || p.name,
                website: p.website,
              }))
      return wrapWithAnchor(
        <PartnersStripBlock
          label={typeof block.label === 'string' && block.label ? block.label : 'Strategic Partners'}
          heading={typeof block.heading === 'string' && block.heading ? block.heading : undefined}
          items={items}
        />,
      )
    }

    case 'testimonialsGrid':
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            <div className="quotes">
              {data.testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="quote rv"
                  style={{ border: '1px solid var(--line)' }}
                >
                  <blockquote>“{t.quote}”</blockquote>
                  <figcaption>
                    {t.author}, {t.locationOrCompany}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>,
      )

    case 'blogList':
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap">
            {data.blogPosts.length === 0 ? (
              <p style={{ color: 'var(--muted)' }}>New stories are coming soon.</p>
            ) : (
              data.blogPosts.map((post) => (
                <Link
                  key={post.slug}
                  className="jrow rv"
                  href={`/resources/blog/${post.slug}`}
                >
                  <div className="img" style={{ position: 'relative' }}>
                    <Image
                      src={post.cardImage.url}
                      alt={post.cardImage.alt}
                      fill
                      sizes="(max-width: 900px) 100vw, 50vw"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                  <div>
                    <span className="eyebrow">
                      {post.date} · {post.category}
                    </span>
                    <h3>{post.title}</h3>
                    <p style={{ color: '#3C4A66', marginBottom: '20px' }}>{post.summary}</p>
                    <span className="link">
                      Read more <ArrowIcon />
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>,
      )

    case 'faqGroups':
      return wrapWithAnchor(
        <section className="pad-s">
          <div className="wrap faq">
            {data.faqGroups.length === 0 ? (
              <p>
                Answers to common questions are coming soon. Have a question now?{' '}
                <Link href="/contact">Contact us</Link>
              </p>
            ) : (
              data.faqGroups.map((group) => (
                <React.Fragment key={group.groupKey}>
                  <h3>{group.groupTitle}</h3>
                  {group.items.map((item) => (
                    <details key={item.question}>
                      <summary>{item.question}</summary>
                      <p>{item.answer}</p>
                    </details>
                  ))}
                </React.Fragment>
              ))
            )}
          </div>
        </section>,
      )

    case 'enquiryBand':
      return wrapWithAnchor(
        <EnquiryBand
          title={String(block.heading || '')}
          description={String(block.text || '')}
          defaultInterest={
            typeof block.defaultInterest === 'string' ? block.defaultInterest : ''
          }
        />,
      )

    case 'contactCards': {
      const cards = Array.isArray(block.cards) ? block.cards : []
      return wrapWithAnchor(
        <section className="pad-s">
          <div className="wrap">
            <div className="cta3">
              {cards.map((c: Record<string, unknown>, idx: number) => {
                const bg =
                  c.colour === 'blue'
                    ? 'var(--blue)'
                    : c.colour === 'tintBlue'
                      ? 'var(--tint-blue)'
                      : 'var(--green)'
                const fg = c.colour === 'tintBlue' ? 'var(--navy)' : '#fff'
                return (
                  <Link
                    key={idx}
                    className="rv"
                    href={resolveLink(c.link as Record<string, unknown> | undefined)}
                    style={{ background: bg, color: fg }}
                  >
                    <h3>{String(c.title || '')}</h3>
                    <p>{String(c.description || '')}</p>
                    <span className="link" style={{ color: fg }}>
                      {String(c.linkLabel || 'Start')} <ArrowIcon />
                    </span>
                  </Link>
                )
              })}
            </div>
          </div>
        </section>,
      )
    }

    case 'richText': {
      return wrapWithAnchor(
        <section className="pad">
          <div className="wrap" style={{ maxWidth: '820px' }}>
            <div className="rv">
              <RichTextBody value={block.body} className="prose" />
            </div>
          </div>
        </section>,
      )
    }

    case 'form': {
      const formType = String(block.formType || 'quote')
      if (formType === 'consultation') {
        return wrapWithAnchor(
          <ConsultationForm
            topics={data.siteData.consultationFormOptions.topics}
            channels={data.siteData.consultationFormOptions.channels}
            times={data.siteData.consultationFormOptions.times}
          />,
        )
      }
      if (formType === 'partner') {
        return wrapWithAnchor(
          <PartnerEnquiryForm
            partnerTypes={data.siteData.partnerFormOptions.partnerTypes}
            interests={data.siteData.partnerFormOptions.interests}
          />,
        )
      }
      return wrapWithAnchor(
        <ThreeStepQuoteForm options={data.siteData.quotePlannerOptions} />,
      )
    }

    case 'adventures':
      return wrapWithAnchor(
        <AdventuresRail
          heading={String(block.heading || 'Go big. The UAE does.')}
          items={data.adventures}
          light={block.settings?.theme === 'light'}
        />,
      )

    default:
      if (process.env.NODE_ENV === 'development') {
        console.warn('Unknown block type:', block.blockType)
      }
      return null
  }
}
