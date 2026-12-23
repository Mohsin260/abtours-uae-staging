import fs from 'node:fs'
import path from 'node:path'
import { buildEnquiryEmail } from '../src/lib/enquiryEmail'
import { determineEnquiryRoute, type EnquirySubmission } from '../src/lib/enquiryUtils'

const OUT_DIR = path.resolve(process.cwd(), 'tmp', 'email-previews')
fs.mkdirSync(OUT_DIR, { recursive: true })

const SAMPLES: Array<{
  data: EnquirySubmission
  interestedIn: string
  enquiryId: number
}> = [
  {
    enquiryId: 101,
    interestedIn: '7-Day UAE Highlights',
    data: {
      type: 'quote_panel',
      website: '',
      loadedAt: 1700000000,
      sourcePage: '/uae-experiences/uae-packages/urban-icon-culture',
      utmSource: 'google',
      utmMedium: 'cpc',
      utmCampaign: 'winter-promo',
      interestedIn: '7-Day UAE Highlights',
      name: 'Sara Ahmed',
      email: 'sara@example.com',
      phone: '+971 50 123 4567',
      travelDates: '15 Jan 2027 – 22 Jan 2027',
      adults: 2,
      children: 1,
      message: 'We would love a creek-view hotel.\n<script>alert(1)</script>\nPlease include a desert safari.',
    },
  },
  {
    enquiryId: 102,
    interestedIn: 'UAE Packages, Desert Safari',
    data: {
      type: 'request_a_quote',
      website: '',
      loadedAt: 1700000000,
      sourcePage: '/contact/request-a-quote',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      selectedOptions: ['UAE Packages', 'Desert Safari'],
      startDate: '2026-12-30',
      nights: 6,
      adults: 2,
      children: 0,
      whereTo: 'Dubai & Abu Dhabi',
      budget: 'Mid-range (4-star)',
      name: 'Omar Hassan',
      email: 'omar@example.com',
      phone: '+44 7700 900123',
      preferredContact: 'WhatsApp',
      message: 'Arriving early morning at DXB Terminal 3.',
    },
  },
  {
    enquiryId: 103,
    interestedIn: 'UAE experience',
    data: {
      type: 'consultation',
      website: '',
      loadedAt: 1700000000,
      sourcePage: '/contact/consultation-request',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      consultationTopic: 'UAE experience',
      consultationMethod: 'Phone call',
      preferredDate: '2026-12-30',
      timeSlot: 'Morning (9 AM – 12 PM)',
      name: 'Website Test',
      phone: '+971500000000',
      email: '',
      message: '',
    },
  },
  {
    enquiryId: 104,
    interestedIn: 'DMC Services',
    data: {
      type: 'partner',
      website: '',
      loadedAt: 1700000000,
      sourcePage: '/contact/partner-enquiries',
      utmSource: 'linkedin',
      utmMedium: 'social',
      utmCampaign: 'b2b-q1',
      partnerType: 'Travel agency / tour operator',
      company: 'Horizon Holidays Ltd',
      country: 'United Kingdom',
      licenceNumber: 'ATOL-12345',
      name: 'Claire Bennett',
      email: 'claire@example.com',
      interestedIn: 'DMC Services',
      message: 'Looking for contracted 2027 UAE ground rates for groups of 20–40.',
    },
  },
  {
    enquiryId: 105,
    interestedIn: 'Dubai in a Day',
    data: {
      type: 'enquiry_band',
      website: '',
      loadedAt: 1700000000,
      sourcePage: '/uae-experiences/dubai',
      utmSource: '',
      utmMedium: '',
      utmCampaign: '',
      name: 'Nadia Khan',
      contact: 'nadia@example.com',
      travelDates: '10 Feb 2027',
      interestedIn: 'Dubai in a Day',
      travellers: '2 adults',
    },
  },
]

const submittedAt = new Date('2026-12-22T05:45:00Z') // 9:45 AM Asia/Dubai
const siteOrigin = 'https://uae.ab.tours'

for (const sample of SAMPLES) {
  const route = determineEnquiryRoute(sample.data)
  const adminUrl = `${siteOrigin}/admin/collections/enquiries/${sample.enquiryId}`
  const built = buildEnquiryEmail({
    data: sample.data,
    route,
    interestedIn: sample.interestedIn,
    enquiryId: sample.enquiryId,
    adminUrl,
    siteOrigin,
    submittedAt,
  })
  const htmlPath = path.join(OUT_DIR, `${sample.data.type}.html`)
  const txtPath = path.join(OUT_DIR, `${sample.data.type}.txt`)
  fs.writeFileSync(htmlPath, built.html, 'utf8')
  fs.writeFileSync(txtPath, built.text, 'utf8')
  console.log(`[preview] ${sample.data.type}: ${built.subject}`)
}
