export interface UtmParams {
  utmSource: string
  utmMedium: string
  utmCampaign: string
}

export interface EnquirySubmitResult {
  ok: boolean
  error?: string
  successMessage?: string
  thankYouHeading?: string
  thankYouText?: string
}

export function getStoredUtmParams(): UtmParams {
  try {
    const raw = sessionStorage.getItem('abUtm')
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UtmParams>
      return {
        utmSource: parsed.utmSource || '',
        utmMedium: parsed.utmMedium || '',
        utmCampaign: parsed.utmCampaign || '',
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { utmSource: '', utmMedium: '', utmCampaign: '' }
}

export async function submitEnquiry(
  payload: Record<string, unknown>,
): Promise<EnquirySubmitResult> {
  const utm = getStoredUtmParams()
  const sourcePage =
    typeof window !== 'undefined' ? window.location.pathname : '/'

  try {
    const res = await fetch('/api/enquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        sourcePage,
        ...utm,
      }),
    })
    const json = (await res.json()) as EnquirySubmitResult
    if (!res.ok || !json.ok) {
      return {
        ok: false,
        error: json.error || 'Unable to submit your request. Please try again.',
      }
    }
    return json
  } catch {
    return {
      ok: false,
      error: 'Network error. Please try again in a moment.',
    }
  }
}
