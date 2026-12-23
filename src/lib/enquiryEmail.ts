import type { EnquiryRoute, EnquirySubmission } from './enquiryUtils'

export interface BuildEnquiryEmailInput {
  data: EnquirySubmission
  route: EnquiryRoute
  interestedIn: string
  enquiryId: string | number
  adminUrl: string
  siteOrigin: string
  submittedAt: Date
}

export interface BuiltEnquiryEmail {
  subject: string
  html: string
  text: string
}

interface TableRow {
  label: string
  textValue: string
  htmlValue: string
}

const ROUTE_LABELS: Record<EnquiryRoute, string> = {
  leisure: 'Leisure',
  outbound: 'Outbound',
  b2b: 'B2B',
}

const FORM_NAMES: Record<EnquirySubmission['type'], string> = {
  quote_panel: 'quote request',
  request_a_quote: 'quote request',
  consultation: 'consultation request',
  partner: 'partner enquiry',
  enquiry_band: 'enquiry',
}

const REQUEST_HEADINGS: Record<EnquirySubmission['type'], string> = {
  quote_panel: 'Trip request',
  request_a_quote: 'Trip request',
  enquiry_band: 'Trip request',
  consultation: 'Consultation request',
  partner: 'Partnership details',
}

const EMAIL_RE = /^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const DATE_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

const DUBAI_TIME_FORMATTER = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Dubai',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
})

export function escapeHtml(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function isValidEmail(val: string): boolean {
  return EMAIL_RE.test(val.trim())
}

function formatIsoDate(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (!ISO_DATE_RE.test(trimmed)) return trimmed
  const [y, m, d] = trimmed.split('-').map(Number)
  const dt = new Date(Date.UTC(y, m - 1, d))
  if (
    Number.isNaN(dt.getTime()) ||
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return trimmed
  }
  return DATE_FORMATTER.format(dt)
}

function formatDubaiTimestamp(date: Date): string {
  return DUBAI_TIME_FORMATTER.format(date).replace(/\b(am|pm)\b/g, (m) => m.toUpperCase())
}

function formatTravellers(adults?: number, children?: number): string {
  const a = typeof adults === 'number' && adults > 0 ? adults : 0
  const c = typeof children === 'number' && children > 0 ? children : 0
  const parts: string[] = []
  if (a > 0) parts.push(`${a} ${a === 1 ? 'adult' : 'adults'}`)
  if (c > 0) parts.push(`${c} ${c === 1 ? 'child' : 'children'}`)
  return parts.join(', ')
}

function truncateText(val: string, maxLen: number): string {
  if (val.length <= maxLen) return val
  return `${val.slice(0, maxLen - 1).trimEnd()}…`
}

function makeTextRow(label: string, value: string): TableRow | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  return {
    label,
    textValue: trimmed,
    htmlValue: escapeHtml(trimmed),
  }
}

function makeEmailRow(label: string, email: string): TableRow | null {
  const trimmed = email.trim()
  if (!trimmed || !isValidEmail(trimmed)) return null
  const escaped = escapeHtml(trimmed)
  return {
    label,
    textValue: trimmed,
    htmlValue: `<a href="mailto:${escaped}" style="color:#14804a;text-decoration:underline;">${escaped}</a>`,
  }
}

function makePhoneRow(label: string, phone: string): TableRow | null {
  const trimmed = phone.trim()
  if (!trimmed) return null
  const digits = trimmed.replace(/[^0-9]/g, '')
  const escapedDisplay = escapeHtml(trimmed)
  if (!digits) {
    return {
      label,
      textValue: trimmed,
      htmlValue: escapedDisplay,
    }
  }
  const telHref = trimmed.startsWith('+') ? `+${digits}` : digits
  const hasWa = digits.length >= 8 && digits.length <= 15
  const waLink = hasWa
    ? ` &nbsp;·&nbsp; <a href="https://wa.me/${digits}" target="_blank" rel="noopener noreferrer" style="color:#14804a;text-decoration:underline;">WhatsApp</a>`
    : ''
  return {
    label,
    textValue: hasWa ? `${trimmed} (WhatsApp: https://wa.me/${digits})` : trimmed,
    htmlValue: `<a href="tel:${escapeHtml(telHref)}" style="color:#1c2440;text-decoration:underline;">${escapedDisplay}</a>${waLink}`,
  }
}

function renderHtmlSection(heading: string, rows: TableRow[]): string {
  if (rows.length === 0) return ''
  const rowsHtml = rows
    .map(
      (row) =>
        `<tr>` +
        `<td width="38%" valign="top" style="padding:10px 12px 10px 0;border-bottom:1px solid #e2d8c8;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#5b6275;font-weight:bold;">${escapeHtml(row.label)}</td>` +
        `<td width="62%" valign="top" style="padding:10px 0;border-bottom:1px solid #e2d8c8;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.45;color:#1c2440;">${row.htmlValue}</td>` +
        `</tr>`,
    )
    .join('')

  return (
    `<tr><td style="padding:22px 28px 6px 28px;">` +
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.3;letter-spacing:1.2px;text-transform:uppercase;color:#263259;font-weight:bold;margin:0 0 8px 0;">${escapeHtml(heading)}</div>` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">${rowsHtml}</table>` +
    `</td></tr>`
  )
}

function renderTextSection(heading: string, rows: TableRow[]): string[] {
  if (rows.length === 0) return []
  const lines = [heading.toUpperCase()]
  for (const row of rows) {
    const labelCol = `${row.label}:`.padEnd(20, ' ')
    lines.push(`${labelCol}${row.textValue}`)
  }
  lines.push('')
  return lines
}

export function buildEnquiryEmail(input: BuildEnquiryEmailInput): BuiltEnquiryEmail {
  const { data, route, interestedIn, enquiryId, adminUrl, siteOrigin, submittedAt } = input
  const routeLabel = ROUTE_LABELS[route]
  const formName = FORM_NAMES[data.type]
  const titleText = `New ${formName}`
  const receivedLine = `Received ${formatDubaiTimestamp(submittedAt)} (Dubai time) · ${routeLabel} · Ref #${enquiryId}`

  const cleanInterestedIn = truncateText(
    interestedIn.replace(/[\r\n]+/g, ' ').trim() || formName,
    80,
  )
  const cleanClientName = data.name.replace(/[\r\n]+/g, ' ').trim()
  const subject = `[${routeLabel}] New ${formName}: ${cleanInterestedIn} · ${cleanClientName}`.replace(
    /[\r\n]+/g,
    ' ',
  )

  const clientRows: TableRow[] = []
  const pushRow = (list: TableRow[], row: TableRow | null) => {
    if (row) list.push(row)
  }

  pushRow(clientRows, makeTextRow('Name', data.name))

  let clientEmail = ''
  if (data.type === 'enquiry_band') {
    const contact = data.contact.trim()
    if (isValidEmail(contact)) {
      clientEmail = contact
      pushRow(clientRows, makeEmailRow('Email', contact))
    } else {
      pushRow(clientRows, makePhoneRow('Phone / WhatsApp', contact))
    }
  } else {
    if (data.email && isValidEmail(data.email)) {
      clientEmail = data.email.trim()
      pushRow(clientRows, makeEmailRow('Email', data.email))
    }
    if ('phone' in data && data.phone) {
      pushRow(clientRows, makePhoneRow('Phone / WhatsApp', data.phone))
    }
    if (data.type === 'request_a_quote' && data.preferredContact) {
      pushRow(clientRows, makeTextRow('Preferred contact', data.preferredContact))
    }
    if (data.type === 'partner') {
      pushRow(clientRows, makeTextRow('Company', data.company))
      pushRow(clientRows, makeTextRow('Country', data.country))
      if (data.licenceNumber) {
        pushRow(clientRows, makeTextRow('Licence number', data.licenceNumber))
      }
    }
  }

  const requestRows: TableRow[] = []
  if (data.type === 'request_a_quote') {
    if (data.selectedOptions.length > 0) {
      pushRow(requestRows, makeTextRow('Interested in', data.selectedOptions.join(', ')))
    }
    pushRow(requestRows, makeTextRow('Destinations', data.whereTo))
    pushRow(requestRows, makeTextRow('Start date', formatIsoDate(data.startDate)))
    if (data.nights > 0) {
      pushRow(
        requestRows,
        makeTextRow('Length', `${data.nights} ${data.nights === 1 ? 'night' : 'nights'}`),
      )
    }
    pushRow(requestRows, makeTextRow('Travellers', formatTravellers(data.adults, data.children)))
    pushRow(requestRows, makeTextRow('Budget', data.budget))
  } else if (data.type === 'quote_panel') {
    pushRow(requestRows, makeTextRow('Interested in', data.interestedIn))
    pushRow(requestRows, makeTextRow('Travel dates', data.travelDates))
    pushRow(requestRows, makeTextRow('Travellers', formatTravellers(data.adults, data.children)))
  } else if (data.type === 'enquiry_band') {
    pushRow(requestRows, makeTextRow('Interested in', data.interestedIn))
    pushRow(requestRows, makeTextRow('Travel dates', data.travelDates))
    pushRow(requestRows, makeTextRow('Travellers', data.travellers))
  } else if (data.type === 'consultation') {
    pushRow(requestRows, makeTextRow('Topic', data.consultationTopic))
    pushRow(requestRows, makeTextRow('Method', data.consultationMethod))
    pushRow(requestRows, makeTextRow('Preferred date', formatIsoDate(data.preferredDate)))
    pushRow(requestRows, makeTextRow('Time of day', data.timeSlot))
  } else if (data.type === 'partner') {
    pushRow(requestRows, makeTextRow('Partner type', data.partnerType))
    pushRow(requestRows, makeTextRow('Interested in', data.interestedIn))
  }

  const rawMessage = 'message' in data ? data.message.trim() : ''

  const cleanOrigin = siteOrigin.replace(/\/+$/, '')
  const rawPath = (data.sourcePage || '/').trim()
  const normalizedPath = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const fullSourceUrl = `${cleanOrigin}${normalizedPath}`

  const campaignParts = [data.utmSource, data.utmMedium, data.utmCampaign]
    .map((s) => s.trim())
    .filter(Boolean)

  const otherRows: TableRow[] = [
    {
      label: 'Source page',
      textValue: fullSourceUrl,
      htmlValue: `<a href="${escapeHtml(fullSourceUrl)}" target="_blank" rel="noopener noreferrer" style="color:#14804a;text-decoration:underline;word-break:break-all;">${escapeHtml(fullSourceUrl)}</a>`,
    },
    {
      label: 'Route',
      textValue: routeLabel,
      htmlValue: escapeHtml(routeLabel),
    },
  ]
  if (campaignParts.length > 0) {
    pushRow(otherRows, makeTextRow('Campaign', campaignParts.join(' / ')))
  }
  pushRow(otherRows, makeTextRow('Reference', `#${enquiryId}`))

  const firstName = cleanClientName.split(/\s+/)[0] || 'the client'
  const footerNote = clientEmail
    ? `Reply to this email to answer ${firstName} directly.`
    : `No email address given. Contact ${firstName} by phone or WhatsApp.`

  const messageHtml = rawMessage
    ? `<tr><td style="padding:22px 28px 6px 28px;">` +
      `<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.3;letter-spacing:1.2px;text-transform:uppercase;color:#263259;font-weight:bold;margin:0 0 8px 0;">Message</div>` +
      `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#ede5d8;border-radius:6px;">` +
      `<tr><td style="padding:14px 16px;font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#1c2440;">${escapeHtml(rawMessage).replace(/\r?\n/g, '<br>')}</td></tr>` +
      `</table>` +
      `</td></tr>`
    : ''

  const otherRowsHtml = otherRows
    .map(
      (row) =>
        `<tr>` +
        `<td width="38%" valign="top" style="padding:6px 12px 6px 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.45;color:#5b6275;font-weight:bold;">${escapeHtml(row.label)}</td>` +
        `<td width="62%" valign="top" style="padding:6px 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#475066;">${row.htmlValue}</td>` +
        `</tr>`,
    )
    .join('')

  const otherHtml =
    `<tr><td style="padding:22px 28px 6px 28px;">` +
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.3;letter-spacing:1.2px;text-transform:uppercase;color:#5b6275;font-weight:bold;margin:0 0 6px 0;">Other details</div>` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;background-color:#f9f6f0;border:1px solid #e2d8c8;">` +
    `<tr><td style="padding:10px 14px;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${otherRowsHtml}</table></td></tr>` +
    `</table>` +
    `</td></tr>`

  const buttonHtml =
    `<tr><td style="padding:22px 28px 18px 28px;">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0">` +
    `<tr><td align="center" bgcolor="#263259" style="background-color:#263259;border-radius:6px;">` +
    `<a href="${escapeHtml(adminUrl)}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none;">Open in CMS</a>` +
    `</td></tr>` +
    `</table>` +
    `</td></tr>`

  const html =
    `<!DOCTYPE html><html><body style="margin:0;padding:0;background-color:#f5efe6;">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f5efe6;">` +
    `<tr><td align="center" style="padding:24px 12px;">` +
    `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;border:1px solid #e2d8c8;">` +
    `<tr><td bgcolor="#263259" style="background-color:#263259;padding:24px 28px;color:#ffffff;">` +
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.3;letter-spacing:2px;text-transform:uppercase;color:#d6deee;margin:0 0 8px 0;">AB TOURS UAE</div>` +
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:22px;line-height:1.25;font-weight:bold;color:#ffffff;margin:0 0 8px 0;">${escapeHtml(titleText)}</div>` +
    `<div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:1.45;color:#d6deee;margin:0;">${escapeHtml(receivedLine)}</div>` +
    `</td></tr>` +
    renderHtmlSection('Client details', clientRows) +
    renderHtmlSection(REQUEST_HEADINGS[data.type], requestRows) +
    messageHtml +
    otherHtml +
    buttonHtml +
    `<tr><td style="padding:0 28px 24px 28px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#5b6275;">${escapeHtml(footerNote)}</td></tr>` +
    `</table>` +
    `</td></tr>` +
    `</table>` +
    `</body></html>`

  const textLines: string[] = [
    titleText.toUpperCase(),
    receivedLine,
    '',
    ...renderTextSection('Client details', clientRows),
    ...renderTextSection(REQUEST_HEADINGS[data.type], requestRows),
  ]
  if (rawMessage) {
    textLines.push('MESSAGE', rawMessage, '')
  }
  textLines.push(
    ...renderTextSection('Other details', [
      ...otherRows,
      { label: 'Open in CMS', textValue: adminUrl, htmlValue: '' },
    ]),
    footerNote,
  )

  return {
    subject,
    html,
    text: textLines.join('\n').trimEnd(),
  }
}
