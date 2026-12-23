'use client'

import React, { useEffect, useRef, useState } from 'react'
import { formatTravelDates } from '@/lib/enquiryUtils'
import { submitEnquiry } from '@/lib/submitEnquiry'
import { Ornament } from './Ornament'
import { useSiteShell } from './SiteShellContext'
import { TravelDatesField } from './TravelDatesField'
import type { QuoteDrawerProps } from './types'

export function QuoteDrawer({ thankYouText = '' }: QuoteDrawerProps) {
  const {
    drawerOpen,
    drawerItem,
    setDrawerItem,
    drawerSent,
    closeDrawer,
    markDrawerSent,
    toast,
  } = useSiteShell()

  const drawerRef = useRef<HTMLElement>(null)
  const itemInputRef = useRef<HTMLInputElement>(null)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const [loadedAt] = useState<number>(() => Date.now())

  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [adults, setAdults] = useState('2')
  const [children, setChildren] = useState('0')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [successHeading, setSuccessHeading] = useState('Your trip is in good hands')
  const [successText, setSuccessText] = useState(
    thankYouText.trim() || "We've received your request and our team will be in touch shortly.",
  )

  useEffect(() => {
    if (!drawerOpen) return

    const focusTimer = setTimeout(() => {
      if (drawerSent) {
        closeButtonRef.current?.focus()
      } else {
        itemInputRef.current?.focus()
      }
    }, 50)

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeDrawer()
        return
      }

      if (e.key === 'Tab' && drawerRef.current) {
        const focusable = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => el.offsetParent !== null)

        if (focusable.length === 0) return

        const first = focusable[0]
        const last = focusable[focusable.length - 1]

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [drawerOpen, drawerSent, closeDrawer])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (submitting) return
    if (!fullName.trim() || !email.trim() || !email.includes('@')) {
      setFormError('Please enter your full name and a valid email address.')
      return
    }
    setFormError('')
    setSubmitting(true)
    const res = await submitEnquiry({
      type: 'quote_panel',
      interestedIn: drawerItem,
      name: fullName,
      email,
      phone,
      travelDates: formatTravelDates(dateFrom, dateTo),
      adults: Number(adults) || 2,
      children: Number(children) || 0,
      message,
      website,
      loadedAt,
    })
    setSubmitting(false)
    if (!res.ok) {
      const msg = res.error || 'Unable to submit enquiry.'
      setFormError(msg)
      toast(msg)
      return
    }
    const okMsg =
      res.successMessage ||
      `Thank you, ${fullName.trim() || 'there'}. We've received your request and our team will be in touch shortly.`
    if (res.thankYouHeading) setSuccessHeading(res.thankYouHeading)
    setSuccessText(okMsg)
    toast(okMsg)
    markDrawerSent()
    setFullName('')
    setEmail('')
    setPhone('')
    setDateFrom('')
    setDateTo('')
    setAdults('2')
    setChildren('0')
    setMessage('')
  }

  return (
    <>
      <div
        className={`drawer-bg${drawerOpen ? ' open' : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <aside
        ref={drawerRef}
        className={`drawer${drawerOpen ? ' open' : ''}${drawerSent ? ' sent' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dTitle"
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="x"
          onClick={closeDrawer}
          aria-label="Close quote panel"
        >
          ×
        </button>

        <div className="hd">
          <Ornament />
          <h2 id="dTitle">Request a quote</h2>
        </div>

        <p className="about">
          {drawerItem
            ? `About: ${drawerItem}. A travel designer will reply with a proposal.`
            : 'Tell us a little and a travel designer will reply with a proposal.'}
        </p>

        <form noValidate onSubmit={handleSubmit}>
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
            I’m interested in
            <input
              ref={itemInputRef}
              value={drawerItem}
              onChange={(e) => setDrawerItem(e.target.value)}
            />
          </label>
          <div className="grid2">
            <label className="field">
              Full name
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </label>
            <label className="field">
              Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
          </div>
          <div className="grid2">
            <label className="field">
              Phone / WhatsApp
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </label>
            <TravelDatesField
              from={dateFrom}
              to={dateTo}
              onFromChange={setDateFrom}
              onToChange={setDateTo}
            />
          </div>
          <div className="grid2">
            <label className="field">
              Adults
              <input
                type="number"
                min={1}
                value={adults}
                onChange={(e) => setAdults(e.target.value)}
              />
            </label>
            <label className="field">
              Children
              <input
                type="number"
                min={0}
                value={children}
                onChange={(e) => setChildren(e.target.value)}
              />
            </label>
          </div>
          <label className="field">
            Anything else?
            <textarea
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </label>
          {formError ? (
            <p role="alert" aria-live="polite" style={{ color: '#991b1b', fontSize: '14px', margin: '0' }}>
              {formError}
            </p>
          ) : null}
          <button
            className="btn btn-green"
            type="submit"
            disabled={submitting}
            style={{ justifyContent: 'center' }}
          >
            {submitting ? 'Sending…' : 'Send my request'}
          </button>
          <p style={{ fontSize: '12.5px', color: 'var(--muted)' }}>
            Every request reaches our UAE travel designers directly.
          </p>
        </form>

        <div className="done">
          <svg className="check" viewBox="0 0 90 90" aria-hidden="true">
            <circle cx="45" cy="45" r="40" />
            <path d="M27 46l12 12 24-26" />
          </svg>
          <h2>{successHeading}</h2>
          <p className="about" style={{ display: 'block' }}>
            {successText}
          </p>
          <button type="button" className="btn btn-line" onClick={closeDrawer}>
            Close
          </button>
        </div>
      </aside>
    </>
  )
}
