'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { formatTravelDates } from '@/lib/enquiryUtils'
import { submitEnquiry } from '@/lib/submitEnquiry'
import { ArrowIcon } from './ArrowIcon'
import { Ornament } from './Ornament'
import { useSiteShell } from './SiteShellContext'
import { TravelDatesField } from './TravelDatesField'
import type { EnquiryBandProps } from './types'

export function EnquiryBand({
  title,
  description,
  defaultInterest = '',
  consultationHref = '/contact/consultation-request',
  consultationLabel = 'Book a consultation',
}: EnquiryBandProps) {
  const { toast } = useSiteShell()
  const [loadedAt] = useState<number>(() => Date.now())
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [interest, setInterest] = useState(defaultInterest)
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)
    const res = await submitEnquiry({
      type: 'enquiry_band',
      name,
      contact,
      travelDates: formatTravelDates(dateFrom, dateTo),
      interestedIn: interest,
      website,
      loadedAt,
    })
    setSubmitting(false)
    if (!res.ok) {
      toast(res.error || 'Unable to submit enquiry.')
      return
    }
    toast(
      res.successMessage ||
        `Thank you, ${name.trim() || 'there'}. We've received your request and our team will be in touch shortly.`,
    )
    setName('')
    setContact('')
    setDateFrom('')
    setDateTo('')
  }

  return (
    <section className="pad-s">
      <div className="wrap">
        <div className="enquire rv">
          <div>
            <Ornament light />
            <h2>{title}</h2>
            <p>{description}</p>
          </div>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              name="website"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: '-9999px',
                width: '1px',
                height: '1px',
                opacity: 0,
              }}
            />
            <label className="field">
              Name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <label className="field">
              Email or WhatsApp
              <input
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
              />
            </label>
            <TravelDatesField
              from={dateFrom}
              to={dateTo}
              onFromChange={setDateFrom}
              onToChange={setDateTo}
            />
            <label className="field full">
              Interested in
              <input
                value={interest}
                onChange={(e) => setInterest(e.target.value)}
              />
            </label>
            <div
              className="full"
              style={{
                display: 'flex',
                gap: '14px',
                flexWrap: 'wrap',
                marginTop: '6px',
              }}
            >
              <button className="btn btn-green" type="submit" disabled={submitting}>
                {submitting ? 'Sending…' : 'Send my request'} <ArrowIcon />
              </button>
              <Link className="btn btn-ghost" href={consultationHref}>
                {consultationLabel}
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
