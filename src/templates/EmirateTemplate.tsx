import Image from 'next/image'
import Link from 'next/link'
import { AdventuresRail } from '@/components/AdventuresRail'
import { ArrowIcon } from '@/components/ArrowIcon'
import { EnquiryBand } from '@/components/EnquiryBand'
import { FAQList } from '@/components/FAQList'
import {
  type GeneralBlockContextData,
  GeneralBlockRenderer,
} from '@/components/GeneralBlockRenderer'
import { Ornament } from '@/components/Ornament'
import { PackageRows } from '@/components/PackageRows'
import { PageHero } from '@/components/PageHero'
import { PriceDisplay } from '@/components/PriceDisplay'
import { PriceTagIcon } from '@/components/PriceTagIcon'
import type {
  ActivityItem,
  AdventureItem,
  DayTripItem,
  EmirateItem,
  PackageItem,
  TicketItem,
} from '@/content/types'

interface EmirateTemplateProps {
  emirate: EmirateItem
  activities?: ActivityItem[]
  trips: DayTripItem[]
  packages: PackageItem[]
  tickets: TicketItem[]
  adventures: AdventureItem[]
  generalData?: GeneralBlockContextData
}

export function EmirateTemplate({
  emirate,
  activities = [],
  trips,
  packages,
  tickets,
  adventures,
  generalData,
}: EmirateTemplateProps) {
  const sc = emirate.sectionControls
  const showStory = !sc?.story?.hidden
  const showAdventures = !sc?.adventures?.hidden && adventures.length >= 2
  const combinedActivities = [
    ...activities.map((a) => ({
      slug: a.slug,
      title: a.title,
      shortDescription: a.shortDescription,
      cardImage: a.cardImage,
      tag: 'Activity',
      durationAndTransport: a.durationAndTransport,
      price: a.price,
      href: `/uae-experiences/activities/${a.slug}`,
      quote: `Activity: ${a.title}`,
    })),
    ...trips.map((t) => ({
      slug: `trip-${t.slug}`,
      title: t.title,
      shortDescription: t.shortDescription,
      cardImage: t.cardImage,
      tag: 'Day trip',
      durationAndTransport: t.durationAndTransport,
      price: t.price,
      href: `/uae-experiences/day-trips/${t.slug}`,
      quote: `Day trip: ${t.title}`,
    })),
  ].slice(0, 6)
  const showActivities = !sc?.dayTrips?.hidden && combinedActivities.length > 0
  const showPackages = !sc?.packages?.hidden && packages.length > 0
  const showTickets = !sc?.tickets?.hidden && tickets.length > 0
  const showKnow = !sc?.goodToKnow?.hidden
  const showFaqs = !sc?.faqs?.hidden && emirate.faqs.length > 0
  const showEnquiry = !sc?.enquiryBand?.hidden

  const storyHeading =
    sc?.story?.heading || emirate.storyHeading || `${emirate.name}, our way`
  const adventuresHeading = sc?.adventures?.heading || `Thrills in ${emirate.name}`
  const activitiesHeading = sc?.dayTrips?.heading || `Activities in ${emirate.name}`
  const packagesHeading =
    sc?.packages?.heading || `UAE packages including ${emirate.name}`
  const ticketsHeading =
    sc?.tickets?.heading || `Attraction tickets in ${emirate.name}`
  const knowHeading = sc?.goodToKnow?.heading || `Good to know before visiting ${emirate.name}`
  const faqsHeading = sc?.faqs?.heading || `${emirate.name} — your questions`
  const enquiryHeading =
    sc?.enquiryBand?.heading ||
    emirate.enquiryBandHeading ||
    `Plan your ${emirate.name} experience`
  const enquiryDesc =
    sc?.enquiryBand?.intro || 'A travel designer replies with ideas and a quote.'

  return (
    <>
      <PageHero
        image={emirate.heroImage}
        videoUrl={emirate.videoUrl}
        eyebrow="UAE Experiences"
        title={emirate.name}
        lead={emirate.tagline}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'UAE Experiences', href: '/uae-experiences' },
          { label: emirate.name },
        ]}
        ctas={[
          {
            label: 'Request a quote',
            quoteItem: `${emirate.name} experience`,
            variant: 'green',
          },
          {
            label: 'Book a consultation',
            href: '/contact/consultation-request',
            variant: 'ghost',
          },
        ]}
      />
      <nav className="jump" aria-label="On this page">
        <div className="wrap">
          {showStory ? <a href="#story">The story</a> : null}
          {showActivities ? <a href="#activities">Activities</a> : null}
          {showPackages ? <a href="#packages">Packages</a> : null}
          {showTickets ? <a href="#tickets">Tickets</a> : null}
          {showKnow ? <a href="#know">Good to know</a> : null}
          {showFaqs ? <a href="#faq">FAQs</a> : null}
        </div>
      </nav>
      {showStory ? (
        <section className="pad" id="story">
          <div className="wrap editorial">
            <div className="rv">
              <Ornament />
              <h2>{storyHeading}</h2>
              {emirate.storyParagraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="img rv" style={{ position: 'relative' }}>
              <Image
                src={emirate.secondaryImage.url}
                alt={emirate.secondaryImage.alt}
                fill
                sizes="(max-width: 900px) 100vw, 50vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
        </section>
      ) : null}
      {showAdventures ? (
        <AdventuresRail
          heading={adventuresHeading}
          intro={sc?.adventures?.intro}
          items={adventures}
        />
      ) : null}
      {showActivities ? (
        <section className="pad-s bg-sand" id="activities" style={{ padding: '100px 0' }}>
          <div className="wrap">
            <div className="head rv">
              <h2>{activitiesHeading}</h2>
              <Link
                className="link"
                href={`/uae-experiences/activities?emirate=${emirate.slug}`}
              >
                All activities in {emirate.name} <ArrowIcon />
              </Link>
            </div>
            <div className="cards">
              {combinedActivities.map((item) => (
                <div key={item.slug} className="card rv">
                  <Link href={item.href} style={{ display: 'contents' }}>
                    <div className="ph wide" style={{ position: 'relative' }}>
                      <Image
                        src={item.cardImage.url}
                        alt={item.cardImage.alt}
                        fill
                        sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                        style={{ objectFit: 'cover' }}
                      />
                      <span className="tag">{item.tag}</span>
                    </div>
                  </Link>
                  <span className="meta">
                    {item.tag === 'Day trip'
                      ? `${emirate.name}${item.durationAndTransport ? ` · ${item.durationAndTransport}` : ''}`
                      : emirate.name}
                  </span>
                  <h3>
                    <Link href={item.href} style={{ textDecoration: 'none' }}>
                      {item.title}
                    </Link>
                  </h3>
                  {item.tag === 'Day trip' && item.shortDescription ? (
                    <p>{item.shortDescription}</p>
                  ) : null}
                  <p className="c7price">
                    <PriceTagIcon />
                    <PriceDisplay price={item.price} />
                  </p>
                  <div className="actions">
                    <Link className="link" href={item.href}>
                      See details <ArrowIcon />
                    </Link>
                    <button type="button" className="link" data-quote={item.quote}>
                      Request a quote <ArrowIcon />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      {showPackages ? (
        <section className="pad" id="packages">
          <div className="wrap">
            <div className="head rv">
              <h2>{packagesHeading}</h2>
              <Link className="link" href="/uae-experiences/uae-packages">
                All UAE packages <ArrowIcon />
              </Link>
            </div>
            <PackageRows packages={packages.slice(0, 2)} />
          </div>
        </section>
      ) : null}
      {showTickets ? (
        <section className="pad-s" id="tickets">
          <div className="wrap">
            <div className="head rv">
              <h2>{ticketsHeading}</h2>
              <Link className="link" href="/uae-experiences/attraction-tickets">
                All tickets <ArrowIcon />
              </Link>
            </div>
            <div className="cards">
              {tickets.slice(0, 3).map((ticket) => {
                const ticketHref = `/uae-experiences/attraction-tickets/${ticket.slug}`
                return (
                  <div key={ticket.slug} className="card rv">
                    <Link href={ticketHref} style={{ display: 'contents' }}>
                      <div className="ph wide" style={{ position: 'relative' }}>
                        <Image
                          src={ticket.cardImage.url}
                          alt={ticket.cardImage.alt}
                          fill
                          sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                          style={{ objectFit: 'cover' }}
                        />
                        <span className="tag">Tickets</span>
                      </div>
                    </Link>
                    <span className="meta">{ticket.emirate || emirate.name}</span>
                    <h3>
                      <Link href={ticketHref} style={{ textDecoration: 'none' }}>
                        {ticket.title}
                      </Link>
                    </h3>
                    <p className="c7price">
                      <PriceTagIcon />
                      <PriceDisplay
                        price={ticket.price || { priceType: 'on_request' }}
                      />
                    </p>
                    <div className="actions">
                      <Link className="link" href={ticketHref}>
                        See details <ArrowIcon />
                      </Link>
                      <button
                        type="button"
                        className="link"
                        data-quote={`Tickets: ${ticket.title}`}
                      >
                        Request a quote <ArrowIcon />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      ) : null}
      {showKnow ? (
        <section className="pad-s" id="know">
          <div className="wrap">
            <div className="head rv">
              <h2>{knowHeading}</h2>
            </div>
            <div className="facts rv">
              <div>
                <span>Best time</span>
                <b>{emirate.bestTime}</b>
              </div>
              <div>
                <span>Getting there</span>
                <b>{emirate.gettingThere}</b>
              </div>
              <div>
                <span>Visa</span>
                <b>{emirate.visaNote}</b>
              </div>
              <div>
                <span>Transfers</span>
                <b>{emirate.transfersNote}</b>
              </div>
            </div>
            {emirate.bestTimeDetails ||
            emirate.gettingThereDetails ||
            emirate.visaNoteDetails ||
            emirate.transfersDetails ? (
              <div className="c7more-about rv">
                <h3>More about visiting {emirate.name}</h3>
                <div className="c7cols">
                  {emirate.bestTimeDetails ? (
                    <div>
                      <h4>Best time</h4>
                      <p>{emirate.bestTimeDetails}</p>
                    </div>
                  ) : null}
                  {emirate.gettingThereDetails ? (
                    <div>
                      <h4>Getting there</h4>
                      <p>{emirate.gettingThereDetails}</p>
                    </div>
                  ) : null}
                  {emirate.visaNoteDetails ? (
                    <div>
                      <h4>Visa</h4>
                      <p>{emirate.visaNoteDetails}</p>
                    </div>
                  ) : null}
                  {emirate.transfersDetails ? (
                    <div>
                      <h4>Transfers</h4>
                      <p>{emirate.transfersDetails}</p>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
      {showFaqs ? (
        <div id="faq">
          <FAQList title={faqsHeading} items={emirate.faqs} />
        </div>
      ) : null}
      {showEnquiry ? (
        <EnquiryBand
          title={enquiryHeading}
          description={enquiryDesc}
          defaultInterest={emirate.name}
        />
      ) : null}
      {generalData && emirate.extraSections?.length
        ? emirate.extraSections.map((block, idx) => (
            <GeneralBlockRenderer
              key={`extra-${idx}`}
              block={block}
              data={generalData}
            />
          ))
        : null}
    </>
  )
}
