export const DEFAULT_SUCCESS_MESSAGE =
  "Thank you, {name}. We've received your request and our team will be in touch shortly."

export const DEFAULT_ERROR_MESSAGE =
  'Unable to submit your request. Please try again.'

/** Returns the CMS success message exactly as written, with {name} filled in. */
export function formatSuccessMessage(template: string | null | undefined, name: string): string {
  const raw = (template || '').trim() || DEFAULT_SUCCESS_MESSAGE
  const cleanName = name.trim() || 'there'
  return raw.replace(/\{name\}/g, cleanName)
}
