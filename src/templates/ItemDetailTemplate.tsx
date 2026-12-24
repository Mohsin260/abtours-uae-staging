import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { ArrowIcon } from '@/components/ArrowIcon'
import { FAQList } from '@/components/FAQList'
import {
  type GeneralBlockContextData,
  GeneralBlockRenderer,
} from '@/components/GeneralBlockRenderer'
import { PageHero } from '@/components/PageHero'
import { PriceDisplay } from '@/components/PriceDisplay'
import { PriceTagIcon } from '@/components/PriceTagIcon'
import { QuoteAside } from '@/components/QuoteAside'
import type { FAQItem } from '@/components/types'
import type {
  ActivityItem,
  ExtraSectionBlock,
  MediaAsset,
  PriceInfo,
  SectionControlItem,
} from '@/content/types'

export interface ItemDetailTemplateProps {
  kind: 'ticket' | 'activity'
  title: string
  emirate: string
  heroImage: MediaAsset
  variant?: string
  price: PriceInfo
  included: string[]
  options: Array<{ name: string; description?: string }>
  duration?: string
  pickup?: string
  highlights?: string[]
  goodToKnow?: string[]
  gallery?: MediaAsset[]
  sectionControls?: Record<string, SectionControlItem>
  faqs?: FAQItem[]
  extraSections?: ExtraSectionBlock[]
  generalData?: GeneralBlockContextData
  moreActivities?: ActivityItem[]
}

const TICKETS_NOTE =
  'Ticket requests are confirmed by our team with dates, times and the best combination for your group.'
const ACTIVITIES_NOTE =
  'Activity requests are confirmed by our team with dates, times and the best combinations to match your plans.'

export function ItemDetailTemplate({
  kind,
  title,
  emirate,
  heroImage,
  variant,
  price,
  included,
  options,
  duration,
  pickup,
  highlights = [],
  goodToKnow = [],
  gallery = [],
  sectionControls: sc,
  faqs = [],
  extraSections,
  generalData,
  moreActivities = [],
}: ItemDetailTemplateProps) {
  const isActivity = kind === 'activity'
  const listName = isActivity ? 'Activities' : 'Attraction Tickets'
  const listHref = isActivity
    ? '/uae-experiences/activities'
    : '/uae-experiences/attraction-tickets'
  const optionsLabel = isActivity ? 'Options' : 'Ticket types'
  const optionFactLabel = isActivity ? 'Option' : 'Ticket type'
  const optionSummary = options.map((o) => o.name).filter(Boolean).join(', ')
  const note = isActivity ? ACTIVITIES_NOTE : TICKETS_NOTE
  const quoteItem = `${isActivity ? 'Activity' : 'Tickets'}: ${title}`

  const showFacts = !sc?.keyFacts?.hidden
  const showGallery = !sc?.gallery?.hidden && gallery.length > 0
  const factsCount =
    (duration ? 1 : 0) +
    (pickup ? 1 : 0) +
    (emirate ? 1 : 0) +
    (optionSummary ? 1 : 0) +
    1

  const showHighlightsAndIncluded = !sc?.highlightsAndIncluded?.hidden
  const showHighlights = showHighlightsAndIncluded && highlights.length > 0
  const showIncluded = showHighlightsAndIncluded && included.length > 0
  const showOptions = options.length > 0
  const showGoodToKnow = goodToKnow.length > 0
  const boxCount = [showHighlights, showIncluded, showOptions, showGoodToKnow].filter(
    Boolean,
  ).length
  // An odd last box fills the row instead of leaving a gap beside it.
  const goodToKnowSpan = boxCount % 2 === 1 ? '1 / -1' : undefined

  return (
    <>
      <PageHero
        image={heroImage}
        eyebrow={emirate ? `${listName} · ${emirate}` : listName}
        title={title}
        lead={variant || undefined}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'UAE Experiences', href: '/uae-experiences' },
          { label: listName, href: listHref },
          { label: title },
        ]}
      />
      <section className="pad">
        <div className="wrap detail">
          <div>
            {showFacts ? (
              <div
                className="facts c7facts rv"
                style={{ '--n': factsCount } as React.CSSProperties}
              >
                {duration ? (
                  <div>
                    <span>Duration</span>
                    <b>{duration}</b>
                  </div>
                ) : null}
                {pickup ? (
                  <div>
                    <span>Pickup</span>
                    <b>{pickup}</b>
                  </div>
                ) : null}
                {emirate ? (
                  <div>
                    <span>Emirate</span>
                    <b>{emirate}</b>
                  </div>
                ) : null}
                {optionSummary ? (
                  <div>
                    <span>{optionFactLabel}</span>
                    <b>{optionSummary}</b>
                  </div>
                ) : null}
                <div>
                  <span>Price</span>
                  <b>
                    <PriceDisplay price={price} />
                  </b>
                </div>
              </div>
            ) : null}

            {boxCount > 0 ? (
              <div className="inc rv c7inc">
                {showHighlights ? (
                  <div style={{ background: 'var(--sand)' }}>
                    <b>Highlights</b>
                    <ul>
                      {highlights.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {showIncluded ? (
                  <div style={{ background: 'var(--tint-green)' }}>
                    <b>What’s included</b>
                    <ul>
                      {included.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {showOptions ? (
                  <div style={{ background: 'var(--sand)' }}>
                    <b>{optionsLabel}</b>
                    <ul>
                      {options.map((opt) => (
                        <li key={opt.name}>
                          <strong>{opt.name}</strong>
                          {opt.description ? ` — ${opt.description}` : ''}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {showGoodToKnow ? (
                  <div
                    style={{
                      background: 'var(--sand)',
                      gridColumn: goodToKnowSpan,
                    }}
                  >
                    <b>Good to know</b>
                    <ul>
                      {goodToKnow.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}

            {showGallery ? (
              <div className="grid-2 rv" style={{ marginTop: '36px' }}>
                {gallery.map((photo, idx) => (
                  <div
                    key={idx}
                    className="ph wide"
                    style={{ position: 'relative' }}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.alt}
                      fill
                      sizes="(max-width: 600px) 100vw, 50vw"
                      style={{ objectFit: 'cover' }}
                    />
                  </div>
                ))}
              </div>
            ) : null}

            <p className="rv" style={{ color: 'var(--muted)', marginTop: '30px' }}>
              {note}
            </p>
          </div>

          <QuoteAside interestedIn={quoteItem} price={price} />
        </div>
      </section>

      {isActivity && moreActivities.length > 0 ? (
        <section className="pad-s">
          <div className="wrap">
            <div className="head rv">
              <h2>More in {emirate}</h2>
            </div>
            <div className="cards">
              {moreActivities.slice(0, 3).map((act) => {
                const href = `/uae-experiences/activities/${act.slug}`
                return (
                  <div key={act.slug} className="card rv">
                    <Link href={href} style={{ display: 'contents' }}>
                      <div className="ph wide" style={{ position: 'relative' }}>
                        <Image
                          src={act.cardImage.url}
                          alt={act.cardImage.alt}
                          fill
                          sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                          style={{ objectFit: 'cover' }}
                        />
                        <span className="tag">Activity</span>
                      </div>
                    </Link>
                    <span className="meta">{act.emirateName}</span>
                    <h3>
                      <Link href={href} style={{ textDecoration: 'none' }}>
                        {act.title}
                      </Link>
                    </h3>
                    <p className="c7price">
                      <PriceTagIcon />
                      <PriceDisplay price={act.price} />
                    </p>
                    <div className="actions">
                      <Link className="link" href={href}>
                        See details <ArrowIcon />
                      </Link>
                      <button
                        type="button"
                        className="link"
                        data-quote={`Activity: ${act.title}`}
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

      {faqs.length > 0 ? (
        <FAQList
          title={isActivity ? 'Activity FAQs' : 'Ticket FAQs'}
          items={faqs}
        />
      ) : null}

      {generalData && extraSections?.length
        ? extraSections.map((block, idx) => (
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
