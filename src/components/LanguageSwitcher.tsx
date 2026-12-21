'use client'

import { usePathname } from 'next/navigation'
import React from 'react'
import {
  getLocalePath,
  isArabicPath,
  setGoogleTranslateCookie,
} from './GoogleTranslate'

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const pathname = usePathname() || '/'
  const isArabic = isArabicPath(pathname)
  const targetLang = isArabic ? 'en' : 'ar'
  const targetHref = getLocalePath(pathname, targetLang)

  const handleClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    if (targetLang === 'ar') {
      setGoogleTranslateCookie('ar')
    } else {
      setGoogleTranslateCookie(null)
    }
    // Full navigation is intentional so Google Translate cleanly translates or wipes DOM wrappers
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.href = `${targetHref}${window.location.search}${window.location.hash}`
  }

  return (
    <a
      href={targetHref}
      onClick={handleClick}
      data-lang-switch=""
      lang={targetLang}
      hrefLang={targetLang}
      className={`lang-switch notranslate${className ? ` ${className}` : ''}`}
      translate="no"
      aria-label={isArabic ? 'Switch to English' : 'Switch to Arabic'}
    >
      {isArabic ? 'English' : 'العربية'}
    </a>
  )
}
