import { describe, expect, it } from 'vitest'
import { buildEnquiryEmail, escapeHtml } from '@/lib/enquiryEmail'
import type { EnquirySubmission } from '@/lib/enquiryUtils'

const SUBMITTED_AT = new Date('2026-12-22T05:45:00Z') // 22 Dec 2026, 9:45 AM Asia/Dubai
const SITE_ORIGIN = 'https://uae.ab.tours'

describe('buildEnquiryEmail', () => {
  it('formats subjects cleanly for all 5 enquiry types and strips line breaks', () => {
    const cases: Array<{
      data: EnquirySubmission
      route: 'leisure' | 'outbound' | 'b2b'
      interestedIn: string
      expected: string
    }> = [
      {
        route: 'leisure',
        interestedIn: 'Dubai\nDesert Safari',
        data: {
          type: 'quote_panel',
          website: '',
          loadedAt: 1,
          sourcePage: '/',
          utmSource: '',
          utmMedium: '',
          utmCampaign: '',
          interestedIn: 'Dubai Desert Safari',
          name: 'Sara Ahmed',
          email: 'sara@example.com',
          phone: '',
          travelDates: '',
          adults: 2,
          children: 0,
          message: '',
        },
        expected: '[Leisure] New quote request: Dubai Desert Safari · Sara Ahmed',
      },
      {
        route: 'outbound',
        interestedIn: 'International Holidays',
        data: {
          type: 'request_a_quote',
          website: '',
          loadedAt: 1,
          sourcePage: '/contact/request-a-quote',
          utmSource: '',
          utmMedium: '',
          utmCampaign: '',
          selectedOptions: ['International Holidays'],
          startDate: '2026-12-30',
          nights: 5,
          adults: 2,
          children: 0,
          whereTo: 'Georgia',
          budget: '',
          name: 'Omar Hassan',
          email: 'omar@example.com',
          phone: '',
          preferredContact: '',
          message: '',
        },
        expected: '[Outbound] New quote request: International Holidays · Omar Hassan',
      },
      {
        route: 'leisure',
        interestedIn: 'UAE experience',
        data: {
          type: 'consultation',
          website: '',
          loadedAt: 1,
          sourcePage: '/contact/consultation-request',
          utmSource: '',
          utmMedium: '',
          utmCampaign: '',
          consultationTopic: 'UAE experience',
          consultationMethod: 'Phone call',
          preferredDate: '2026-12-30',
          timeSlot: '',
          name: 'Website Test',
          phone: '+971500000000',
          email: '',
          message: '',
        },
        expected: '[Leisure] New consultation request: UAE experience · Website Test',
      },
      {
        route: 'b2b',
        interestedIn: 'DMC Services',
        data: {
          type: 'partner',
          website: '',
          loadedAt: 1,
          sourcePage: '/contact/partner-enquiries',
          utmSource: '',
          utmMedium: '',
          utmCampaign: '',
          partnerType: 'Travel agency',
          company: 'Horizon Ltd',
          country: 'UK',
          licenceNumber: '',
          name: 'Claire Bennett',
          email: 'claire@example.com',
          interestedIn: 'DMC Services',
          message: '',
        },
        expected: '[B2B] New partner enquiry: DMC Services · Claire Bennett',
      },
      {
        route: 'leisure',
        interestedIn: 'Dubai in a Day',
        data: {
          type: 'enquiry_band',
          website: '',
          loadedAt: 1,
          sourcePage: '/uae-experiences/dubai',
          utmSource: '',
          utmMedium: '',
          utmCampaign: '',
          name: 'Nadia Khan',
          contact: 'nadia@example.com',
          travelDates: '',
          interestedIn: 'Dubai in a Day',
          travellers: '',
        },
        expected: '[Leisure] New enquiry: Dubai in a Day · Nadia Khan',
      },
    ]

    for (const c of cases) {
      const res = buildEnquiryEmail({
        data: c.data,
        route: c.route,
        interestedIn: c.interestedIn,
        enquiryId: 11,
        adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/11`,
        siteOrigin: SITE_ORIGIN,
        submittedAt: SUBMITTED_AT,
      })
      expect(res.subject).toBe(c.expected)
    }
  })

  it('omits empty rows and hides raw internal keys from HTML', () => {
    const res = buildEnquiryEmail({
      data: {
        type: 'request_a_quote',
        website: '',
        loadedAt: 1,
        sourcePage: '/contact/request-a-quote',
        utmSource: '',
        utmMedium: '',
        utmCampaign: '',
        selectedOptions: ['UAE Packages'],
        startDate: '2026-12-30',
        nights: 5,
        adults: 2,
        children: 0,
        whereTo: '',
        budget: '',
        name: 'Omar Hassan',
        email: 'omar@example.com',
        phone: '',
        preferredContact: '',
        message: '',
      },
      route: 'leisure',
      interestedIn: 'UAE Packages',
      enquiryId: 12,
      adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/12`,
      siteOrigin: SITE_ORIGIN,
      submittedAt: SUBMITTED_AT,
    })

    expect(res.html).not.toContain('>Budget<')
    expect(res.html).not.toContain('>Destinations<')
    expect(res.html).not.toContain('>Preferred contact<')
    expect(res.html).not.toContain('>Campaign<')
    expect(res.html).not.toContain('consultationTopic')
    expect(res.html).not.toContain('sourcePage:')
    expect(res.html).toContain('30 Dec 2026')
    expect(res.html).toContain('2 adults')
    expect(res.html).not.toContain('0 children')
  })

  it('formats 1 adult, 1 child and escapes <script> in HTML while keeping plain text raw', () => {
    const res = buildEnquiryEmail({
      data: {
        type: 'quote_panel',
        website: '',
        loadedAt: 1,
        sourcePage: '/',
        utmSource: '',
        utmMedium: '',
        utmCampaign: '',
        interestedIn: 'Desert Safari',
        name: "O'Connor",
        email: 'oconnor@example.com',
        phone: '+971 50 123 4567',
        travelDates: '10 Jan 2027',
        adults: 1,
        children: 1,
        message: 'Line 1\n<script>alert(1)</script>',
      },
      route: 'leisure',
      interestedIn: 'Desert Safari',
      enquiryId: 13,
      adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/13`,
      siteOrigin: SITE_ORIGIN,
      submittedAt: SUBMITTED_AT,
    })

    expect(res.html).toContain('1 adult, 1 child')
    expect(res.html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;')
    expect(res.html).toContain('Line 1<br>&lt;script&gt;')
    expect(res.html).not.toContain('<script>')
    expect(res.text).toContain('<script>alert(1)</script>')
    expect(escapeHtml("a'b")).toBe('a&#39;b')
  })

  it('shows "No email address given" footer for consultation without email', () => {
    const res = buildEnquiryEmail({
      data: {
        type: 'consultation',
        website: '',
        loadedAt: 1,
        sourcePage: '/contact/consultation-request',
        utmSource: '',
        utmMedium: '',
        utmCampaign: '',
        consultationTopic: 'UAE experience',
        consultationMethod: 'Phone call',
        preferredDate: '2026-12-30',
        timeSlot: 'Morning',
        name: 'Website Test',
        phone: '+971500000000',
        email: '',
        message: '',
      },
      route: 'leisure',
      interestedIn: 'UAE experience',
      enquiryId: 11,
      adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/11`,
      siteOrigin: SITE_ORIGIN,
      submittedAt: SUBMITTED_AT,
    })

    expect(res.html).toContain('No email address given. Contact Website by phone or WhatsApp.')
    expect(res.html).not.toContain('consultationTopic')
    expect(res.html).toContain('https://wa.me/971500000000')
  })

  it('maps enquiry_band contact to Email for email addresses and Phone / WhatsApp for phone numbers', () => {
    const emailRes = buildEnquiryEmail({
      data: {
        type: 'enquiry_band',
        website: '',
        loadedAt: 1,
        sourcePage: '/uae-experiences/dubai',
        utmSource: '',
        utmMedium: '',
        utmCampaign: '',
        name: 'Nadia Khan',
        contact: 'nadia@example.com',
        travelDates: '',
        interestedIn: 'Dubai',
        travellers: '',
      },
      route: 'leisure',
      interestedIn: 'Dubai',
      enquiryId: 14,
      adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/14`,
      siteOrigin: SITE_ORIGIN,
      submittedAt: SUBMITTED_AT,
    })

    expect(emailRes.html).toContain('mailto:nadia@example.com')
    expect(emailRes.html).toContain('Reply to this email to answer Nadia directly.')

    const phoneRes = buildEnquiryEmail({
      data: {
        type: 'enquiry_band',
        website: '',
        loadedAt: 1,
        sourcePage: '/uae-experiences/dubai',
        utmSource: '',
        utmMedium: '',
        utmCampaign: '',
        name: 'Nadia Khan',
        contact: '+971 50 987 6543',
        travelDates: '',
        interestedIn: 'Dubai',
        travellers: '',
      },
      route: 'leisure',
      interestedIn: 'Dubai',
      enquiryId: 15,
      adminUrl: `${SITE_ORIGIN}/admin/collections/enquiries/15`,
      siteOrigin: SITE_ORIGIN,
      submittedAt: SUBMITTED_AT,
    })

    expect(phoneRes.html).toContain('Phone / WhatsApp')
    expect(phoneRes.html).toContain('tel:+971509876543')
    expect(phoneRes.html).toContain('https://wa.me/971509876543')
    expect(phoneRes.html).toContain('No email address given. Contact Nadia by phone or WhatsApp.')
  })
})
