import config from '@payload-config'
import { NextResponse } from 'next/server'
import { getPayload } from 'payload'
import { normalizePhone } from '@/collections/Clients'
import { buildEnquiryEmail } from '@/lib/enquiryEmail'
import {
  determineEnquiryRoute,
  type EnquirySubmission,
  enquirySubmissionSchema,
  mapPartnerTypeToClientType,
} from '@/lib/enquiryUtils'
import { checkEnquiryRateLimit } from '@/lib/rateLimit'
import {
  DEFAULT_ERROR_MESSAGE,
  formatSuccessMessage,
} from '@/lib/formatEnquiryMessage'
import type { Client, Enquiry } from '@/payload-types'

const MIN_SUBMIT_MS = 3000

function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for')
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() || 'unknown'
  }
  return req.headers.get('x-real-ip') || 'unknown'
}

function extractClientFields(input: EnquirySubmission) {
  let name = ''
  let email = ''
  let phone = ''
  let country = ''
  let company = ''
  let preferredContact = ''
  let clientType: Client['clientType'] = 'Individual'

  if (input.type === 'quote_panel') {
    name = input.name
    email = input.email.trim().toLowerCase()
    phone = normalizePhone(input.phone)
  } else if (input.type === 'request_a_quote') {
    name = input.name
    email = input.email.trim().toLowerCase()
    phone = normalizePhone(input.phone)
    preferredContact = input.preferredContact
  } else if (input.type === 'consultation') {
    name = input.name
    email = input.email ? input.email.trim().toLowerCase() : ''
    phone = normalizePhone(input.phone)
    preferredContact = input.consultationMethod
  } else if (input.type === 'partner') {
    name = input.name
    email = input.email.trim().toLowerCase()
    company = input.company
    country = input.country
    clientType = mapPartnerTypeToClientType(input.partnerType)
  } else if (input.type === 'enquiry_band') {
    name = input.name
    const contactTrimmed = input.contact.trim()
    if (contactTrimmed.includes('@')) {
      email = contactTrimmed.toLowerCase()
    } else {
      phone = normalizePhone(contactTrimmed)
    }
  }

  return {
    name,
    email,
    phone,
    country,
    company,
    preferredContact,
    clientType,
  }
}

function buildInterestedIn(input: EnquirySubmission): string {
  if (input.type === 'quote_panel') return input.interestedIn || 'Quote panel'
  if (input.type === 'request_a_quote') {
    return (
      input.selectedOptions.join(', ') ||
      input.whereTo ||
      'Request a Quote'
    )
  }
  if (input.type === 'consultation') return input.consultationTopic
  if (input.type === 'partner') return input.interestedIn || input.partnerType
  return input.interestedIn || 'Enquiry band'
}

export async function POST(req: Request) {
  let configuredError = DEFAULT_ERROR_MESSAGE
  try {
    const payload = await getPayload({ config })
    const formSettings = await payload.findGlobal({
      slug: 'form-settings',
      overrideAccess: true,
    })
    configuredError = formSettings?.messages?.errorMessage || DEFAULT_ERROR_MESSAGE

    let body: unknown
    try {
      body = await req.json()
    } catch {
      return NextResponse.json(
        { ok: false, error: configuredError },
        { status: 400 },
      )
    }

    const parsed = enquirySubmissionSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Unable to submit enquiry. Please check the required fields.' },
        { status: 400 },
      )
    }

    const data = parsed.data
    if (data.website || Date.now() - data.loadedAt < MIN_SUBMIT_MS) {
      return NextResponse.json(
        { ok: false, error: configuredError },
        { status: 400 },
      )
    }

    const ip = getClientIp(req)
    const { allowed } = await checkEnquiryRateLimit(payload, ip)
    if (!allowed) {
      return NextResponse.json(
        { ok: false, error: 'Too many submissions. Please wait a few minutes and try again.' },
        { status: 429 },
      )
    }

  const now = new Date().toISOString()
  const route = determineEnquiryRoute(data)
  const cFields = extractClientFields(data)

  // Upsert client: match by email, then normalised phone, else create
  let existingClient: Client | null = null
  if (cFields.email) {
    const byEmail = await payload.find({
      collection: 'clients',
      where: { email: { equals: cFields.email } },
      limit: 1,
      overrideAccess: true,
    })
    existingClient = byEmail.docs[0] || null
  }
  if (!existingClient && cFields.phone) {
    const byPhone = await payload.find({
      collection: 'clients',
      where: { phone: { equals: cFields.phone } },
      limit: 1,
      overrideAccess: true,
    })
    existingClient = byPhone.docs[0] || null
  }

  let clientDoc: Client
  if (existingClient) {
    const updateData: Partial<Client> = {
      lastEnquiryDate: now,
    }
    if (!existingClient.name && cFields.name) updateData.name = cFields.name
    if (!existingClient.email && cFields.email) updateData.email = cFields.email
    if (!existingClient.phone && cFields.phone) updateData.phone = cFields.phone
    if (!existingClient.country && cFields.country) updateData.country = cFields.country
    if (!existingClient.company && cFields.company) updateData.company = cFields.company
    if (!existingClient.preferredContact && cFields.preferredContact) {
      updateData.preferredContact = cFields.preferredContact
    }
    if (
      existingClient.clientType === 'Individual' &&
      cFields.clientType &&
      cFields.clientType !== 'Individual'
    ) {
      updateData.clientType = cFields.clientType
    }

    clientDoc = await payload.update({
      collection: 'clients',
      id: existingClient.id,
      data: updateData,
      overrideAccess: true,
    })
  } else {
    clientDoc = await payload.create({
      collection: 'clients',
      data: {
        name: cFields.name || 'Website Visitor',
        email: cFields.email || undefined,
        phone: cFields.phone || undefined,
        country: cFields.country || undefined,
        company: cFields.company || undefined,
        clientType: cFields.clientType,
        preferredContact: cFields.preferredContact || undefined,
        firstSourcePage: data.sourcePage || '/',
        firstEnquiryDate: now,
        lastEnquiryDate: now,
      },
      overrideAccess: true,
    })
  }

  const interestedIn = buildInterestedIn(data)
  const { website: _w, loadedAt: _l, ...rawSubmission } = data

  const enquiryData: Omit<Enquiry, 'id' | 'createdAt' | 'updatedAt'> = {
    type: data.type,
    client: clientDoc.id,
    interestedIn,
    sourcePage: data.sourcePage || '/',
    route,
    status: 'new',
    submitterName: cFields.name,
    submitterEmail: cFields.email || undefined,
    submitterPhone: cFields.phone || undefined,
    travelDates:
      data.type === 'quote_panel' || data.type === 'enquiry_band'
        ? data.travelDates || undefined
        : data.type === 'request_a_quote'
          ? data.startDate || undefined
          : undefined,
    nights: data.type === 'request_a_quote' ? data.nights : undefined,
    adults:
      data.type === 'quote_panel' || data.type === 'request_a_quote'
        ? data.adults
        : undefined,
    children:
      data.type === 'quote_panel' || data.type === 'request_a_quote'
        ? data.children
        : undefined,
    whereTo: data.type === 'request_a_quote' ? data.whereTo || undefined : undefined,
    budget: data.type === 'request_a_quote' ? data.budget || undefined : undefined,
    preferredContact:
      data.type === 'request_a_quote' ? data.preferredContact || undefined : undefined,
    consultationTopic:
      data.type === 'consultation' ? data.consultationTopic : undefined,
    consultationMethod:
      data.type === 'consultation' ? data.consultationMethod : undefined,
    preferredDate:
      data.type === 'consultation' ? data.preferredDate || undefined : undefined,
    timeSlot: data.type === 'consultation' ? data.timeSlot || undefined : undefined,
    partnerType: data.type === 'partner' ? data.partnerType : undefined,
    company: data.type === 'partner' ? data.company : undefined,
    country: data.type === 'partner' ? data.country : undefined,
    licenceNumber:
      data.type === 'partner' ? data.licenceNumber || undefined : undefined,
    message:
      data.type === 'quote_panel' ||
      data.type === 'request_a_quote' ||
      data.type === 'consultation' ||
      data.type === 'partner'
        ? data.message || undefined
        : data.travellers
          ? `Travellers: ${data.travellers}`
          : undefined,
    utmSource: data.utmSource || undefined,
    utmMedium: data.utmMedium || undefined,
    utmCampaign: data.utmCampaign || undefined,
    rawSubmission,
    emailStatus: 'pending',
  }

  const enquiryDoc = await payload.create({
    collection: 'enquiries',
    data: enquiryData,
    overrideAccess: true,
  })

  const recipientMap = formSettings?.recipients
  const recipient =
    route === 'b2b'
      ? recipientMap?.b2b
      : route === 'outbound'
        ? recipientMap?.outbound
        : recipientMap?.leisure

  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin
  const adminUrl = `${origin}/admin/collections/enquiries/${enquiryDoc.id}`

  const emailContent = buildEnquiryEmail({
    data,
    route,
    interestedIn,
    enquiryId: enquiryDoc.id,
    adminUrl,
    siteOrigin: origin,
    submittedAt: enquiryDoc.createdAt ? new Date(enquiryDoc.createdAt) : new Date(),
  })

  if (recipient && payload.email?.name === 'console') {
    const msg =
      'Email is not set up on the server (SMTP settings missing in Vercel). The enquiry is saved here in the CMS.'
    payload.logger.warn(
      `[enquiry] Email not sent for enquiry ${enquiryDoc.id}: SMTP adapter is not configured (console adapter active).`,
    )
    await payload.update({
      collection: 'enquiries',
      id: enquiryDoc.id,
      data: {
        emailStatus: 'not sent',
        emailError: msg,
      },
      overrideAccess: true,
    })
  } else if (recipient) {
    try {
      await payload.sendEmail({
        to: recipient,
        ...(cFields.email && /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(cFields.email)
          ? { replyTo: cFields.email }
          : {}),
        subject: emailContent.subject,
        text: emailContent.text,
        html: emailContent.html,
      })
      await payload.update({
        collection: 'enquiries',
        id: enquiryDoc.id,
        data: { emailStatus: 'sent' },
        overrideAccess: true,
      })
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Email send failed'
      await payload.update({
        collection: 'enquiries',
        id: enquiryDoc.id,
        data: { emailStatus: 'failed', emailError: errMsg },
        overrideAccess: true,
      })
    }
  } else {
    await payload.update({
      collection: 'enquiries',
      id: enquiryDoc.id,
      data: {
        emailStatus: 'skipped',
        emailError: `No recipient configured in Form Settings for route "${route}".`,
      },
      overrideAccess: true,
    })
  }

  const msgs = formSettings?.messages
  const templateByType =
    data.type === 'request_a_quote'
      ? msgs?.quoteSuccess
      : data.type === 'consultation'
        ? msgs?.consultationSuccess
        : data.type === 'partner'
          ? msgs?.partnerSuccess
          : msgs?.quickEnquirySuccess

  const successMessage = formatSuccessMessage(templateByType, data.name || '')

  return NextResponse.json({
    ok: true,
    successMessage,
    errorMessage: configuredError,
    thankYouHeading: formSettings?.thankYouHeading || 'Your trip is in good hands',
    thankYouText:
      formSettings?.thankYouText ||
      "We've received your request and our team will be in touch shortly.",
  })
  } catch {
    return NextResponse.json(
      { ok: false, error: configuredError },
      { status: 500 },
    )
  }
}
