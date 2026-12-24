import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { JsonLd } from '@/components/JsonLd'
import { type AnyBlock, RenderBlocks } from '@/components/RenderBlocks'
import type { CrumbItem } from '@/components/types'
import {
  getActivities,
  getActivity,
  getAdventures,
  getAllCMSPageSegments,
  getB2BService,
  getB2BServices,
  getBlogPost,
  getBlogPosts,
  getDayTrip,
  getDayTrips,
  getDestinationForStyle,
  getDestinations,
  getEmirate,
  getEmirates,
  getFAQGroups,
  getGuide,
  getGuides,
  getHolidayStyle,
  getHolidayStyles,
  getHomepagePageFromCMS,
  getHomepagePartners,
  getPackage,
  getPackages,
  getPageByPathFromCMS,
  getPartners,
  getRedirectForPath,
  getTestimonials,
  getTicket,
  getTickets,
} from '@/content'
import { getCMSSiteData } from '@/content/globals'
import {
  buildArticleJsonLd,
  buildBreadcrumbJsonLd,
  buildFaqPageJsonLd,
} from '@/lib/jsonLd'
import { buildPageMetadata } from '@/lib/seo'
import { B2BServiceTemplate } from '@/templates/B2BServiceTemplate'
import { BespokeTemplate } from '@/templates/BespokeTemplate'
import { DayTripDetailTemplate } from '@/templates/DayTripDetailTemplate'
import { DestinationDetailTemplate } from '@/templates/DestinationDetailTemplate'
import { EmirateTemplate } from '@/templates/EmirateTemplate'
import { HolidayStyleTemplate } from '@/templates/HolidayStyleTemplate'
import { ItemDetailTemplate } from '@/templates/ItemDetailTemplate'
import { PackageDetailTemplate } from '@/templates/PackageDetailTemplate'
import {
  BlogPostTemplate,
  GuideArticleTemplate,
} from '@/templates/ResourcesTemplates'
import { getSiteUrl } from '@/lib/siteUrl'

export const dynamicParams = true

export async function generateMetadata({
  params,
}: {
  params: Promise<{ segments?: string[] }>
}): Promise<Metadata> {
  const [{ segments: rawSegments = [] }, { isEnabled: isDraft }] =
    await Promise.all([params, draftMode()])
  const segments = rawSegments[0] === 'ar' ? rawSegments.slice(1) : rawSegments
  return buildPageMetadata(segments, isDraft)
}

export async function generateStaticParams() {
  const [
    cmsPaths,
    emirates,
    dayTrips,
    packages,
    holidayStyles,
    b2bServices,
    guides,
    blogPosts,
  ] = await Promise.all([
    getAllCMSPageSegments(),
    getEmirates(),
    getDayTrips(),
    getPackages(),
    getHolidayStyles(),
    getB2BServices(),
    getGuides(),
    getBlogPosts(),
  ])

  const staticPaths: string[][] = [
    [],
    ['uae-experiences'],
    ...emirates.map((e) => ['uae-experiences', e.slug]),
    ['uae-experiences', 'activities'],
    ['uae-experiences', 'day-trips'],
    ...dayTrips.map((t) => ['uae-experiences', 'day-trips', t.slug]),
    ['uae-experiences', 'uae-packages'],
    ...packages.map((p) => ['uae-experiences', 'uae-packages', p.slug]),
    ['uae-experiences', 'attraction-tickets'],
    ['international-holidays'],
    ...holidayStyles.map((s) => ['international-holidays', s.slug]),
    ['international-holidays', 'bespoke-itineraries'],
    ['b2b-corporate'],
    ...b2bServices.map((s) => ['b2b-corporate', s.slug]),
    ['about'],
    ['about', 'company-profile'],
    ['about', 'why-ab-tours'],
    ['about', 'strategic-partners'],
    ['about', 'testimonials'],
    ['resources'],
    ['resources', 'travel-guides'],
    ...guides.map((g) => ['resources', 'travel-guides', g.slug]),
    ['resources', 'blog'],
    ...blogPosts.map((p) => ['resources', 'blog', p.slug]),
    ['resources', 'faqs'],
    ['contact'],
    ['contact', 'request-a-quote'],
    ['contact', 'consultation-request'],
    ['contact', 'partner-enquiries'],
    ['privacy-policy'],
    ['terms'],
  ]

  const seen = new Set<string>()
  const combined: Array<{ segments: string[] }> = []
  for (const segs of [...cmsPaths, ...staticPaths]) {
    const key = segs.join('/')
    if (!seen.has(key)) {
      seen.add(key)
      combined.push({ segments: segs })
    }
  }
  return combined
}

async function getRenderData(isDraft = false, searchEmirate?: string) {
  const [
    activities,
    dayTrips,
    packages,
    adventures,
    holidayStyles,
    destinations,
    emirates,
    b2bServices,
    guides,
    tickets,
    partners,
    homepagePartners,
    testimonials,
    blogPosts,
    faqGroups,
    siteData,
  ] = await Promise.all([
    getActivities(undefined, isDraft),
    getDayTrips(undefined, isDraft),
    getPackages(undefined, isDraft),
    getAdventures(undefined, isDraft),
    getHolidayStyles(isDraft),
    getDestinations(undefined, isDraft),
    getEmirates(isDraft),
    getB2BServices(isDraft),
    getGuides(undefined, isDraft),
    getTickets(undefined, isDraft),
    getPartners(isDraft),
    getHomepagePartners(isDraft),
    getTestimonials(isDraft),
    getBlogPosts(isDraft),
    getFAQGroups(isDraft),
    getCMSSiteData(),
  ])

  return {
    dayTrips,
    packages,
    adventures,
    holidayStyles,
    destinations,
    emirates,
    b2bServices,
    partners: homepagePartners,
    guides,
    general: {
      activities,
      searchEmirate,
      dayTrips,
      packages,
      tickets,
      guides,
      destinations,
      adventures,
      partners,
      testimonials,
      blogPosts,
      faqGroups,
      siteData,
    },
  }
}

function getBaseUrl(): string {
  return getSiteUrl()
}

function defaultCrumbsFromSegments(segments: string[]): CrumbItem[] {
  const crumbs: CrumbItem[] = [{ label: 'Home', href: '/' }]
  let acc = ''
  segments.forEach((seg, idx) => {
    acc += `/${seg}`
    const label = seg
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ')
    crumbs.push(
      idx === segments.length - 1 ? { label } : { label, href: acc },
    )
  })
  return crumbs
}

export default async function CatchAllPage({
  params,
  searchParams,
}: {
  params: Promise<{ segments?: string[] }>
  searchParams?: Promise<{ emirate?: string }>
}) {
  const [{ segments: rawSegments = [] }, resolvedSearch, { isEnabled: isDraft }] =
    await Promise.all([
      params,
      searchParams ?? Promise.resolve({} as { emirate?: string }),
      draftMode(),
    ])
  const segments = rawSegments[0] === 'ar' ? rawSegments.slice(1) : rawSegments
  const searchEmirate = resolvedSearch?.emirate || undefined
  const baseUrl = getBaseUrl()
  const currentPath = segments.length === 0 ? '/' : `/${segments.join('/')}`

  // 1. Homepage
  if (segments.length === 0) {
    const [cmsHome, renderData] = await Promise.all([
      getHomepagePageFromCMS(isDraft),
      getRenderData(isDraft),
    ])
    if (!cmsHome?.layout || cmsHome.layout.length === 0) {
      notFound()
    }
    const blocks = cmsHome.layout as AnyBlock[]
    return (
      <div className="is-home">
        <RenderBlocks blocks={blocks} data={renderData} />
      </div>
    )
  }

  // 2. CMS Page by full nested path
  const cmsPage = await getPageByPathFromCMS(segments, isDraft)
  if (cmsPage && Array.isArray(cmsPage.layout) && cmsPage.layout.length > 0) {
    const renderData = await getRenderData(isDraft, searchEmirate)
    const crumbs = defaultCrumbsFromSegments(segments)
    return (
      <>
        <JsonLd data={buildBreadcrumbJsonLd(baseUrl, crumbs, currentPath)} />
        <RenderBlocks blocks={cmsPage.layout as AnyBlock[]} data={renderData} />
      </>
    )
  }

  // 3. Collection item routes (seeded Pages are handled in step 2; missing/unpublished Pages 404)
  const [a, b, c] = segments
  const defaultBreadcrumbLd = (
    <JsonLd
      data={buildBreadcrumbJsonLd(
        baseUrl,
        defaultCrumbsFromSegments(segments),
        currentPath,
      )}
    />
  )

  if (a === 'uae-experiences' && b) {
    if (b === 'activities' && c) {
      const activity = await getActivity(c, isDraft)
      if (activity) {
        const [allActivities, renderData] = await Promise.all([
          getActivities(undefined, isDraft),
          activity.extraSections?.length ? getRenderData(isDraft) : Promise.resolve(undefined),
        ])
        const moreActivities = allActivities
          .filter((x) => x.emirate === activity.emirate && x.slug !== activity.slug)
          .slice(0, 3)
        return (
          <>
            {defaultBreadcrumbLd}
            {activity.faqs.length > 0 ? (
              <JsonLd data={buildFaqPageJsonLd(activity.faqs)} />
            ) : null}
            <ItemDetailTemplate
              kind="activity"
              title={activity.title}
              emirate={activity.emirateName}
              heroImage={activity.cardImage}
              price={activity.price}
              included={activity.included}
              options={activity.ticketTypes}
              duration={activity.durationAndTransport}
              pickup={activity.pickupNote}
              highlights={activity.highlights}
              goodToKnow={activity.goodToKnow}
              gallery={activity.gallery}
              sectionControls={activity.sectionControls}
              faqs={activity.faqs}
              extraSections={activity.extraSections}
              generalData={renderData?.general}
              moreActivities={moreActivities}
            />
          </>
        )
      }
    }
    if (b === 'day-trips' && c) {
      const trip = await getDayTrip(c, isDraft)
      if (trip) {
        const generalData = trip.extraSections?.length
          ? (await getRenderData(isDraft)).general
          : undefined
        return (
          <>
            {defaultBreadcrumbLd}
            {trip.faqs.length > 0 ? (
              <JsonLd data={buildFaqPageJsonLd(trip.faqs)} />
            ) : null}
            <DayTripDetailTemplate trip={trip} generalData={generalData} />
          </>
        )
      }
    }
    if (b === 'attraction-tickets' && c && segments.length === 3) {
      const ticket = await getTicket(c, isDraft)
      if (ticket) {
        return (
          <>
            {defaultBreadcrumbLd}
            {ticket.faqs && ticket.faqs.length > 0 ? (
              <JsonLd data={buildFaqPageJsonLd(ticket.faqs)} />
            ) : null}
            <ItemDetailTemplate
              kind="ticket"
              title={ticket.title}
              emirate={ticket.emirate}
              heroImage={ticket.cardImage}
              price={ticket.price || { priceType: 'on_request' }}
              included={ticket.whatsIncluded || []}
              options={ticket.ticketTypes || []}
              faqs={ticket.faqs}
            />
          </>
        )
      }
    }
    if (b === 'uae-packages' && c) {
      const pkg = await getPackage(c, isDraft)
      if (pkg) {
        const generalData = pkg.extraSections?.length
          ? (await getRenderData(isDraft)).general
          : undefined
        return (
          <>
            {defaultBreadcrumbLd}
            {pkg.faqs.length > 0 ? (
              <JsonLd data={buildFaqPageJsonLd(pkg.faqs)} />
            ) : null}
            <PackageDetailTemplate pkg={pkg} generalData={generalData} />
          </>
        )
      }
    }
    if (
      !c &&
      b !== 'activities' &&
      b !== 'day-trips' &&
      b !== 'uae-packages' &&
      b !== 'attraction-tickets'
    ) {
      const emirate = await getEmirate(b, isDraft)
      if (emirate) {
        const [activities, trips, pkgs, tks, adventures] = await Promise.all([
          getActivities({ emirate: b }, isDraft),
          getDayTrips({ emirate: b }, isDraft),
          getPackages({ emirateName: emirate.name }, isDraft),
          getTickets({ emirateName: emirate.name }, isDraft),
          getAdventures({ emirate: b }, isDraft),
        ])
        const generalData = emirate.extraSections?.length
          ? (await getRenderData(isDraft)).general
          : undefined
        return (
          <>
            {defaultBreadcrumbLd}
            {emirate.faqs.length > 0 ? (
              <JsonLd data={buildFaqPageJsonLd(emirate.faqs)} />
            ) : null}
            <EmirateTemplate
              emirate={emirate}
              activities={activities}
              trips={trips}
              packages={pkgs}
              tickets={tks}
              adventures={adventures}
              generalData={generalData}
            />
          </>
        )
      }
    }
  }

  if (a === 'international-holidays' && b && c && segments.length === 3) {
    const match = await getDestinationForStyle(b, c, isDraft)
    if (match) {
      const allStyleDestinations = await getDestinations({ styleSlug: b }, isDraft)
      const moreDestinations = allStyleDestinations
        .filter((d) => d.slug !== match.destination.slug)
        .slice(0, 3)
      return (
        <>
          {defaultBreadcrumbLd}
          <DestinationDetailTemplate
            style={match.style}
            destination={match.destination}
            moreDestinations={moreDestinations}
          />
        </>
      )
    }
  }

  if (a === 'international-holidays' && b && !c) {
    const style = await getHolidayStyle(b, isDraft)
    if (style) {
      if (b === 'bespoke-itineraries') {
        const generalData = style.extraSections?.length
          ? (await getRenderData(isDraft)).general
          : undefined
        return (
          <>
            {defaultBreadcrumbLd}
            <BespokeTemplate style={style} generalData={generalData} />
          </>
        )
      }
      const [destinations, generalData] = await Promise.all([
        getDestinations({ styleSlug: b }, isDraft),
        style.extraSections?.length
          ? getRenderData(isDraft).then((r) => r.general)
          : Promise.resolve(undefined),
      ])
      return (
        <>
          {defaultBreadcrumbLd}
          <HolidayStyleTemplate
            style={style}
            destinations={destinations}
            generalData={generalData}
          />
        </>
      )
    }
  }

  if (a === 'b2b-corporate' && b && !c) {
    const service = await getB2BService(b, isDraft)
    if (service) {
      const generalData = service.extraSections?.length
        ? (await getRenderData(isDraft)).general
        : undefined
      return (
        <>
          {defaultBreadcrumbLd}
          <B2BServiceTemplate service={service} generalData={generalData} />
        </>
      )
    }
  }

  if (a === 'resources' && c) {
    if (b === 'travel-guides') {
      const [guide, allGuides] = await Promise.all([
        getGuide(c, isDraft),
        getGuides(undefined, isDraft),
      ])
      if (guide) {
        const related = allGuides.filter((g) => g.slug !== c).slice(0, 3)
        return (
          <>
            {defaultBreadcrumbLd}
            <JsonLd
              data={buildArticleJsonLd({
                title: guide.title,
                description: guide.intro,
                url: `${baseUrl}${currentPath}`,
                image: guide.cardImage.url.startsWith('/')
                  ? `${baseUrl}${guide.cardImage.url}`
                  : guide.cardImage.url,
              })}
            />
            <GuideArticleTemplate guide={guide} related={related} />
          </>
        )
      }
    }
    if (b === 'blog') {
      const post = await getBlogPost(c, isDraft)
      if (post) {
        return (
          <>
            {defaultBreadcrumbLd}
            <JsonLd
              data={buildArticleJsonLd({
                title: post.title,
                description: post.summary,
                url: `${baseUrl}${currentPath}`,
                image: post.cardImage.url.startsWith('/')
                  ? `${baseUrl}${post.cardImage.url}`
                  : post.cardImage.url,
                datePublished: post.date || undefined,
              })}
            />
            <BlogPostTemplate post={post} />
          </>
        )
      }
    }
  }

  // 4. Check redirects before 404
  const foundRedirect = await getRedirectForPath(currentPath)
  if (foundRedirect) {
    if (foundRedirect.permanent) {
      permanentRedirect(foundRedirect.url)
    }
    redirect(foundRedirect.url)
  }

  notFound()
}
