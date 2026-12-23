import config from '@payload-config'
import { getPayload } from 'payload'
import type {
  FooterProps,
  HeaderProps,
  MediaAsset,
  NavGroup,
} from '@/components/types'
import { buildTravelAgencyJsonLd } from '@/lib/jsonLd'
import { buildPageUrl } from '@/lib/urlResolver'
import type { SiteData } from './types'
import { siteData } from './static/site'
import { getSiteUrl } from '@/lib/siteUrl'

interface LinkGroupValue {
  type?: 'internal' | 'external' | null
  internalPath?: string | null
  url?: string | null
  newTab?: boolean | null
}

function resolveLinkHref(link?: LinkGroupValue | null, fallback = '#'): string {
  if (!link) return fallback
  if (link.type === 'external' && link.url) return link.url
  if (link.internalPath) return link.internalPath
  return fallback
}

function resolveMedia(media: unknown, fallbackAlt = ''): MediaAsset | undefined {
  if (media && typeof media === 'object' && 'url' in media && typeof media.url === 'string') {
    const alt = 'alt' in media && typeof media.alt === 'string' ? media.alt : fallbackAlt
    return { url: media.url, alt }
  }
  return undefined
}

export interface CMSSiteShell {
  header: HeaderProps
  footer: FooterProps
  whatsappNumber: string
  thankYouText: string
  colourStyle: Record<string, string>
  analyticsId?: string
  defaultSeoDescription?: string
  shareImageUrl?: string
  faviconUrl?: string
  travelAgencyJsonLd: Record<string, unknown>
}

export async function getCMSSiteShell(): Promise<CMSSiteShell> {
  const baseUrl = getSiteUrl()
  const fallback: CMSSiteShell = {
    header: siteData.header,
    footer: siteData.footer,
    whatsappNumber: siteData.whatsapp.number,
    thankYouText: '',
    colourStyle: {},
    travelAgencyJsonLd: buildTravelAgencyJsonLd({
      name: 'AB Tours UAE',
      url: baseUrl,
      address: siteData.contactDetails.office,
      telephone: siteData.contactDetails.phone,
    }),
  }

  try {
    const payload = await getPayload({ config })
    const [branding, headerDoc, footerDoc, contactDoc, formDoc, siteDoc] = await Promise.all([
      payload.findGlobal({ slug: 'branding', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'header', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'footer', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'contact-details', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'form-settings', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: true }),
    ])

    const colourStyle: Record<string, string> = {}
    const overrides = branding?.colourOverrides
    if (overrides) {
      if (overrides.blue) colourStyle['--blue'] = overrides.blue
      if (overrides.green) colourStyle['--green'] = overrides.green
      if (overrides.sun) colourStyle['--sun'] = overrides.sun
      if (overrides.night) colourStyle['--night'] = overrides.night
      if (overrides.cream) colourStyle['--cream'] = overrides.cream
    }

    const fullColourLogo = resolveMedia(branding?.fullColourLogo, 'AB Tours UAE')
    const whiteLogo = resolveMedia(branding?.whiteLogo, 'AB Tours UAE')
    const favicon = resolveMedia(branding?.favicon, 'AB Tours UAE')

    const navGroups: NavGroup[] =
      headerDoc?.mainMenu && headerDoc.mainMenu.length > 0
        ? headerDoc.mainMenu.map((item, idx) => {
            const fallbackGroup =
              siteData.header.navGroups[idx] || siteData.header.navGroups[0]
            const key =
              (['uae-experiences', 'international-holidays', 'b2b-corporate'][
                idx
              ] as NavGroup['key']) || fallbackGroup.key
            return {
              key,
              label: item.label || fallbackGroup.label,
              intro: item.introText || fallbackGroup.intro,
              overviewHref: resolveLinkHref(item.link, fallbackGroup.overviewHref),
              featureImage:
                resolveMedia(item.featurePhoto, item.label) ||
                fallbackGroup.featureImage,
              items:
                item.dropdownLinks && item.dropdownLinks.length > 0
                  ? item.dropdownLinks.map((d) => ({
                      title: d.name,
                      description: d.shortLine || '',
                      href: resolveLinkHref(d.link, '#'),
                    }))
                  : fallbackGroup.items,
            }
          })
        : siteData.header.navGroups

    const header: HeaderProps = {
      ...siteData.header,
      tagline: headerDoc?.tagline || siteData.header.tagline,
      topLinks:
        headerDoc?.topLinks && headerDoc.topLinks.length > 0
          ? headerDoc.topLinks.map((t) => ({
              label: t.label,
              href: resolveLinkHref(t.link, '#'),
            }))
          : siteData.header.topLinks,
      navGroups,
      ctaLabel: headerDoc?.ctaLabel || siteData.header.ctaLabel,
      ctaHref: resolveLinkHref(headerDoc?.ctaLink, siteData.header.ctaHref),
      logoImage: fullColourLogo,
      logoWhiteImage: whiteLogo,
    }

    const rawLegalLinks =
      footerDoc?.legalLinks && footerDoc.legalLinks.length > 0
        ? footerDoc.legalLinks.map((l) => ({
            label: l.label,
            href: resolveLinkHref(l.link, '#'),
          }))
        : siteData.footer.legalLinks

    const publishedPagesRes = await payload.find({
      collection: 'pages',
      where: { _status: { equals: 'published' } },
      limit: 500,
      depth: 1,
      overrideAccess: true,
    })
    const publishedPaths = new Set(publishedPagesRes.docs.map((p) => buildPageUrl(p)))
    const filteredLegalLinks = rawLegalLinks.filter(
      (l) => !l.href.startsWith('/') || publishedPaths.has(l.href),
    )

    const rawSocials = (contactDoc?.socialLinks || [])
      .map((s) => ({
        platform: (s.platform || '').trim(),
        url: (s.url || '').trim(),
      }))
      .filter((s) => s.platform && s.url)

    const footer: FooterProps = {
      ...siteData.footer,
      description: footerDoc?.description || siteData.footer.description,
      address: contactDoc?.officeAddress || siteData.footer.address,
      phone: contactDoc?.phone || siteData.footer.phone,
      email: contactDoc?.email || siteData.footer.email,
      licenceNumbers: contactDoc?.licenceNumbers || siteData.footer.licenceNumbers,
      columns:
        footerDoc?.columns && footerDoc.columns.length > 0
          ? footerDoc.columns.map((col) => ({
              title: col.heading,
              links: (col.links || []).map((l) => ({
                label: l.label,
                href: resolveLinkHref(l.link, '#'),
              })),
            }))
          : siteData.footer.columns,
      copyright: footerDoc?.bottomText || siteData.footer.copyright,
      legalLinks: filteredLegalLinks,
      socialLinks: rawSocials,
      logoImage: whiteLogo || fullColourLogo,
    }

    const shareImage = resolveMedia(branding?.defaultSocialImage, 'AB Tours UAE')
    const socialLinks = rawSocials.map((s) => s.url)

    return {
      header,
      footer,
      whatsappNumber: contactDoc?.whatsappNumber || siteData.whatsapp.number,
      thankYouText:
        formDoc?.thankYouText && !formDoc.thankYouText.includes('[response time]')
          ? formDoc.thankYouText
          : '',
      colourStyle,
      analyticsId: siteDoc?.analyticsId || undefined,
      defaultSeoDescription: siteDoc?.defaultSeoDescription || undefined,
      shareImageUrl: shareImage?.url,
      faviconUrl: favicon?.url,
      travelAgencyJsonLd: buildTravelAgencyJsonLd({
        name: siteDoc?.siteName || 'AB Tours UAE',
        url: baseUrl,
        logo: fullColourLogo?.url ? `${baseUrl}${fullColourLogo.url}` : undefined,
        address: contactDoc?.officeAddress || siteData.contactDetails.office,
        telephone: contactDoc?.phone || siteData.contactDetails.phone,
        sameAs: socialLinks,
      }),
    }
  } catch {
    return fallback
  }
}

export async function getCMSSiteData(): Promise<SiteData> {
  try {
    const payload = await getPayload({ config })
    const [siteDoc, contactDoc, formDoc] = await Promise.all([
      payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'contact-details', depth: 1, overrideAccess: true }),
      payload.findGlobal({ slug: 'form-settings', depth: 1, overrideAccess: true }),
    ])

    const quoteOptions =
      formDoc?.quotePlanningOptions && formDoc.quotePlanningOptions.length > 0
        ? formDoc.quotePlanningOptions.map((opt, idx) => {
            const fallbackOpt =
              siteData.quotePlannerOptions[idx % siteData.quotePlannerOptions.length]
            return {
              label: opt.label,
              image: resolveMedia(opt.photo, opt.label) || fallbackOpt.image,
            }
          })
        : siteData.quotePlannerOptions

    const mapLabels = (arr: Array<{ label: string }> | null | undefined, fallback: string[]) =>
      arr && arr.length > 0 ? arr.map((item) => item.label).filter(Boolean) : fallback

    return {
      ...siteData,
      contactDetails: {
        office: contactDoc?.officeAddress || siteData.contactDetails.office,
        phone: contactDoc?.phone || siteData.contactDetails.phone,
        whatsapp: contactDoc?.whatsappNumber || siteData.contactDetails.whatsapp,
        email: contactDoc?.email || siteData.contactDetails.email,
        officeHours: contactDoc?.officeHours?.trim() || undefined,
        mapLink: contactDoc?.mapLink?.trim() || undefined,
      },
      quotePlannerOptions: quoteOptions,
      consultationFormOptions: {
        topics: mapLabels(
          formDoc?.consultationTopics,
          siteData.consultationFormOptions.topics,
        ),
        channels: mapLabels(
          formDoc?.consultationMethods,
          siteData.consultationFormOptions.channels,
        ),
        times: mapLabels(formDoc?.timeSlots, siteData.consultationFormOptions.times),
      },
      partnerFormOptions: {
        partnerTypes: mapLabels(
          formDoc?.partnerTypes,
          siteData.partnerFormOptions.partnerTypes,
        ),
        interests: mapLabels(
          formDoc?.partnerInterests,
          siteData.partnerFormOptions.interests,
        ),
      },
      notFound: {
        title: siteDoc?.notFoundTitle || siteData.notFound.title,
        lead: siteDoc?.notFoundText || siteData.notFound.lead,
      },
    }
  } catch {
    return siteData
  }
}
