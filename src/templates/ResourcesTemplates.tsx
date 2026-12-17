import Image from 'next/image'
import Link from 'next/link'
import React from 'react'
import { ArrowIcon } from '@/components/ArrowIcon'
import { EnquiryBand } from '@/components/EnquiryBand'
import { Ornament } from '@/components/Ornament'
import { PageHero } from '@/components/PageHero'
import { PlainHero } from '@/components/PlainHero'
import type { BlogPostItem, FAQGroupItem, GuideItem } from '@/content/types'

export function GuidesListTemplate({ guides }: { guides: GuideItem[] }) {
  return (
    <>
      <PlainHero
        eyebrow="Resources"
        title="Travel Guides"
        lead="Practical guides to plan with confidence."
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: 'Travel Guides' },
        ]}
      />
      <section className="pad">
        <div className="wrap">
          <div className="cards">
            {guides.map((guide) => (
              <Link
                key={guide.slug}
                className="card rv"
                href={`/resources/travel-guides/${guide.slug}`}
              >
                <div className="ph wide" style={{ position: 'relative' }}>
                  <Image
                    src={guide.cardImage.url}
                    alt={guide.cardImage.alt}
                    fill
                    sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                    style={{ objectFit: 'cover' }}
                  />
                  <span className="tag">{guide.tag}</span>
                </div>
                <h3>{guide.title}</h3>
                <span className="link">
                  Read the guide <ArrowIcon />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}

export function GuideArticleTemplate({
  guide,
  related,
}: {
  guide: GuideItem
  related: GuideItem[]
}) {
  return (
    <>
      <PageHero
        image={guide.cardImage}
        eyebrow={guide.tag}
        title={guide.title}
        lead={guide.intro}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: 'Travel Guides', href: '/resources/travel-guides' },
          { label: guide.title },
        ]}
      />
      <section className="pad">
        <div className="wrap" style={{ maxWidth: '820px' }}>
          <div className="rv">
            <Ornament />
            <p
              style={{
                fontSize: '19px',
                color: 'var(--navy)',
                marginTop: '20px',
                marginBottom: '24px',
              }}
            >
              {guide.intro}
            </p>
            {guide.bodyParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                style={{ color: '#3C4A66', fontSize: '16.5px', marginBottom: '18px' }}
              >
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>
      {guide.relatedLinks?.length ? (
        <section className="pad-s bg-sand">
          <div className="wrap">
            <div className="head rv">
              <h2>Related experiences</h2>
              <Link className="link" href="/resources/travel-guides">
                All guides <ArrowIcon />
              </Link>
            </div>
            <div className="cards">
              {guide.relatedLinks.map((item) => (
                <Link key={item.href} className="card rv" href={item.href}>
                  <div className="ph wide" style={{ position: 'relative' }}>
                    <Image
                      src={item.image.url}
                      alt={item.image.alt}
                      fill
                      sizes="(max-width: 600px) 100vw, (max-width: 980px) 50vw, 33vw"
                      style={{ objectFit: 'cover' }}
                    />
                    <span className="tag">{item.tag}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <span className="link">
                    Explore <ArrowIcon />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : related.length > 0 ? (
        <section className="pad-s bg-sand">
          <div className="wrap">
            <div className="head rv">
              <h2>More travel guides</h2>
              <Link className="link" href="/resources/travel-guides">
                All guides <ArrowIcon />
              </Link>
            </div>
            <div className="cards">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  className="card rv"
                  href={`/resources/travel-guides/${item.slug}`}
                >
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
                  <h3>{item.title}</h3>
                  <span className="link">
                    Read the guide <ArrowIcon />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}
      <EnquiryBand
        title="Planning a trip to the UAE?"
        description="Tell us your dates and interests and our travel designers will prepare a proposal."
        defaultInterest={guide.title}
      />
    </>
  )
}

export function BlogListTemplate({ posts }: { posts: BlogPostItem[] }) {
  return (
    <>
      <PlainHero
        eyebrow="Resources"
        title="Blog"
        lead="Stories and news from the AB Tours UAE team."
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: 'Blog' },
        ]}
      />
      <section className="pad">
        <div className="wrap">
          {posts.length === 0 ? (
            <p style={{ color: 'var(--muted)' }}>New stories are coming soon.</p>
          ) : (
            posts.map((post) => (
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
      </section>
    </>
  )
}

export function BlogPostTemplate({ post }: { post: BlogPostItem }) {
  return (
    <>
      <PageHero
        image={post.cardImage}
        eyebrow={`${post.date} · ${post.category}`}
        title={post.title}
        lead={post.summary}
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: 'Blog', href: '/resources/blog' },
          { label: post.title },
        ]}
      />
      <section className="pad">
        <div className="wrap" style={{ maxWidth: '820px' }}>
          <div className="rv">
            <Ornament />
            <p
              style={{
                fontFamily: 'var(--mono)',
                fontSize: '12px',
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: 'var(--muted)',
                marginTop: '18px',
                marginBottom: '20px',
              }}
            >
              {post.date} · {post.category}
            </p>
            {post.bodyParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                style={{ color: '#3C4A66', fontSize: '16.5px', marginBottom: '18px' }}
              >
                {paragraph}
              </p>
            ))}
            <p style={{ marginTop: '32px' }}>
              <Link className="btn btn-line" href="/resources/blog">
                Back to blog <ArrowIcon />
              </Link>
            </p>
          </div>
        </div>
      </section>
    </>
  )
}

export function FAQsTemplate({ groups }: { groups: FAQGroupItem[] }) {
  return (
    <>
      <PlainHero
        eyebrow="Resources"
        title="FAQs"
        lead="Quick answers to common questions."
        crumbs={[
          { label: 'Home', href: '/' },
          { label: 'Resources', href: '/resources' },
          { label: 'FAQs' },
        ]}
      />
      <section className="pad-s">
        <div className="wrap faq">
          {groups.length === 0 ? (
            <p>
              Answers to common questions are coming soon. Have a question now?{' '}
              <Link href="/contact">Contact us</Link>
            </p>
          ) : (
            groups.map((group) => (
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
      </section>
    </>
  )
}
