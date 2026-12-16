import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { ArrowIcon } from '@/components/ArrowIcon'
import { DestinationCard } from '@/components/DestinationCard'
import { DestinationDaysAccordion } from '@/components/DestinationDaysAccordion'
import { Ornament } from '@/components/Ornament'
import { PageHero } from '@/components/PageHero'
import { PriceDisplay } from '@/components/PriceDisplay'
import { QuoteAside } from '@/components/QuoteAside'
import type { DestinationItem, HolidayStyleItem } from '@/content/types'

interface DestinationDetailTemplateProps {
  style: HolidayStyleItem
  destination: DestinationItem
  moreDestinations?: DestinationItem[]
}

function IncludedIcon({ label }: { label: string }) {
  const key = label.trim().toLowerCase()
  let path: React.ReactNode = <circle cx="12" cy="12" r="8" />
  if (key === 'hotel accommodation') {
    path = <path d="M3 20V8l9-4 9 4v12M9 20v-6h6v6" />
  } else if (key === 'breakfast') {
    path = <path d="M4 11h13a3 3 0 0 1 0 6h-1M4 11v4a5 5 0 0 0 5 5h3a5 5 0 0 0 5-5v-4M8 3v4M12 3v4" />
  } else if (key === 'transfers') {
    path = <path d="M5 17h14l-1.5-6h-11zM7 17v2M17 17v2M6.5 11L8 6h8l1.5 5" />
  } else if (key === 'sightseeing') {
    path = (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" />
      </>
    )
  } else if (key === 'travel insurance') {
    path = <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
  }

  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      {path}
    </svg>
  )
}

export function DestinationDetailTemplate({
  style,
  destination,
  moreDestinations = [],
}: DestinationDetailTemplateProps) {
  const included = destination.included || []
  const gallery = destination.gallery || []
  const isCruise = style.slug === 'cruises'
  const secondFactLabel = isCruise ? 'Sailing dates' : 'Region'
  const secondFactValue = isCruise ? destination.bestSeason : destination.region
  const price = destination.price || { priceType: 'on_request' as const }

  const factsCount =
    (destination.tripLength ? 1 : 0) + (secondFactValue ? 1 : 0) + 1

  return (
    <>
      <PageHero
        image={destination.cardImage}
        eyebrow={style.title}
        title={destination.name}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'International Holidays', href: '/international-holidays' },
          { label: style.title, href: `/international-holidays/${style.slug}` },
          { label: destination.name },
        ]}
      />
      <section className="pad">
        <div className="wrap detail">
          <div>
            <div
              className="facts c7facts rv"
              style={{ '--n': factsCount } as React.CSSProperties}
            >
              {destination.tripLength ? (
                <div>
                  <span>Length</span>
                  <b>{destination.tripLength}</b>
                </div>
              ) : null}
              {secondFactValue ? (
                <div>
                  <span>{secondFactLabel}</span>
                  <b>{secondFactValue}</b>
                </div>
              ) : null}
              <div>
                <span>Price</span>
                <b>
                  <PriceDisplay price={price} />
                </b>
              </div>
            </div>

            <div className="rv" style={{ marginTop: '34px' }}>
              <Ornament />
              {destination.shortDescription ? (
                <p
                  style={{
                    fontSize: '18px',
                    color: '#3C4A66',
                    maxWidth: '680px',
                    marginTop: '20px',
                  }}
                >
                  {destination.shortDescription}
                </p>
              ) : null}
              {included.length > 0 ? (
                <>
                  <h3 style={{ marginTop: '30px' }}>What’s included</h3>
                  <ul className="c7icons" aria-label="Included">
                    {included.map((item) => (
                      <li key={item}>
                        <IncludedIcon label={item} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>

            <DestinationDaysAccordion days={destination.days || []} />

            {destination.importantNotes ? (
              <div className="rv" style={{ marginTop: '34px' }}>
                <h3 style={{ marginBottom: '16px' }}>Important notes</h3>
                <p
                  style={{
                    fontSize: '18px',
                    color: '#3C4A66',
                    maxWidth: '680px',
                    whiteSpace: 'pre-line',
                  }}
                >
                  {destination.importantNotes}
                </p>
              </div>
            ) : null}

            {gallery.length > 0 ? (
              <div className="grid-2 rv" style={{ marginTop: '36px' }}>
                {gallery.map((img, i) => (
                  <div
                    key={`${img.url}-${i}`}
                    className="ph wide"
                    style={{ position: 'relative' }}
                  >
                    <Image
                      src={img.url}
                      alt={img.alt}
                      fill
                      sizes="(max-width: 980px) 100vw, 50vw"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <QuoteAside
            interestedIn={`${style.title}: ${destination.name}`}
            price={price}
          />
        </div>
      </section>

      {moreDestinations.length > 0 ? (
        <section className="pad-s">
          <div className="wrap">
            <div className="head rv">
              <h2>More {style.title.toLowerCase()}</h2>
              <Link className="link" href={`/international-holidays/${style.slug}`}>
                See all <ArrowIcon />
              </Link>
            </div>
            <div className="cards">
              {moreDestinations.slice(0, 3).map((d) => (
                <DestinationCard key={d.slug} style={style} dest={d} />
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </>
  )
}
