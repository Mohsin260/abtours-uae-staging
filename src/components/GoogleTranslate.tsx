'use client'

import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

interface TranslateElementConstructor {
  new (
    options: {
      pageLanguage: string
      includedLanguages: string
      layout: number
      autoDisplay: boolean
    },
    elementId: string,
  ): unknown
}

declare global {
  interface Window {
    googleTranslateElementInit?: () => void
    google?: {
      translate?: {
        TranslateElement?: TranslateElementConstructor
      }
    }
  }
}

const HIDE_STYLE_ID = 'abtours-gt-hide-styles'
const SCRIPT_ID = 'abtours-gt-script'

const HIDE_CSS = `
.goog-te-banner-frame,
.goog-te-banner-frame.skiptranslate,
iframe.goog-te-banner-frame,
iframe.skiptranslate,
#goog-gt-tt,
.goog-te-balloon-frame,
.goog-tooltip,
.goog-tooltip:hover,
.VIpgJd-ZVi9od-ORHb-OEVmcd,
.VIpgJd-ZVi9od-aZ2wEe-wOHMyf,
.VIpgJd-ZVi9od-aZ2wEe-OiiCO,
.VIpgJd-ZVi9od-aZ2wEe,
.VIpgJd-ZVi9od-SmfZ-OEVmcd,
.VIpgJd-ZVi9od-l4eHX-hSRGPd,
.VIpgJd-yAWNEb-L7lbkb {
  display: none !important;
  visibility: hidden !important;
  opacity: 0 !important;
  width: 0 !important;
  height: 0 !important;
  pointer-events: none !important;
}

.goog-text-highlight {
  background: transparent !important;
  background-color: transparent !important;
  box-shadow: none !important;
}

html,
body {
  top: 0 !important;
  position: static !important;
  margin-top: 0 !important;
}

#google_translate_element,
#google_translate_element.skiptranslate,
.goog-te-gadget,
.goog-te-gadget-simple {
  position: fixed !important;
  left: -9999px !important;
  top: -9999px !important;
  width: 1px !important;
  height: 1px !important;
  overflow: hidden !important;
  opacity: 0 !important;
  pointer-events: none !important;
}
`

export function isArabicPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false
  return pathname === '/ar' || pathname.startsWith('/ar/')
}

export function getLocalePath(pathname: string, targetLang: 'en' | 'ar'): string {
  const clean = pathname || '/'
  if (targetLang === 'ar') {
    if (isArabicPath(clean)) return clean
    return clean === '/' ? '/ar' : `/ar${clean.startsWith('/') ? clean : `/${clean}`}`
  }
  if (!isArabicPath(clean)) return clean
  const stripped = clean.slice(3)
  return stripped.length > 0 ? stripped : '/'
}

export function setGoogleTranslateCookie(lang: 'ar' | null): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return

  const hostname = window.location.hostname
  const rootDomain = hostname.startsWith('www.') ? hostname.slice(4) : hostname
  const isLocal =
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname)

  if (lang === 'ar') {
    const value = '/en/ar'
    document.cookie = `googtrans=${value}; path=/; SameSite=Lax`
    if (!isLocal && rootDomain.includes('.')) {
      document.cookie = `googtrans=${value}; path=/; domain=.${rootDomain}; SameSite=Lax`
    }
    return
  }

  document.cookie = 'googtrans=; path=/; max-age=0; SameSite=Lax'
  document.cookie = `googtrans=; path=/; domain=${hostname}; max-age=0; SameSite=Lax`
  if (!isLocal && rootDomain.includes('.')) {
    document.cookie = `googtrans=; path=/; domain=.${rootDomain}; max-age=0; SameSite=Lax`
  }
}

function injectHideStyles(): void {
  if (typeof document === 'undefined') return
  if (document.getElementById(HIDE_STYLE_ID)) return
  const style = document.createElement('style')
  style.id = HIDE_STYLE_ID
  style.textContent = HIDE_CSS
  document.head.appendChild(style)
}

function hideGoogleTranslateBar(): void {
  if (typeof document === 'undefined') return
  if (document.body) {
    document.body.style.top = '0px'
    document.body.style.position = 'static'
    document.body.style.marginTop = '0px'
  }
  document.documentElement.style.marginTop = '0px'

  const frames = document.querySelectorAll<HTMLElement>(
    'iframe.goog-te-banner-frame, .goog-te-banner-frame, #goog-gt-tt, .VIpgJd-ZVi9od-ORHb-OEVmcd, .VIpgJd-ZVi9od-aZ2wEe-wOHMyf',
  )
  frames.forEach((el) => {
    el.style.setProperty('display', 'none', 'important')
    el.style.setProperty('visibility', 'hidden', 'important')
    el.style.setProperty('height', '0px', 'important')
  })
}

function triggerArabic(): boolean {
  const combo = document.querySelector<HTMLSelectElement>('.goog-te-combo')
  if (!combo) return false
  if (combo.value !== 'ar') {
    combo.value = 'ar'
    combo.dispatchEvent(new Event('change', { bubbles: true }))
  }
  hideGoogleTranslateBar()
  return true
}

function loadGoogleScript(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return

  const init = () => {
    const TranslateElement = window.google?.translate?.TranslateElement
    const container = document.getElementById('google_translate_element')
    if (!TranslateElement || !container) return
    if (container.childElementCount > 0) {
      triggerArabic()
      return
    }
    new TranslateElement(
      {
        pageLanguage: 'en',
        includedLanguages: 'ar',
        layout: 0,
        autoDisplay: true,
      },
      'google_translate_element',
    )
    triggerArabic()
  }

  window.googleTranslateElementInit = init

  if (window.google?.translate?.TranslateElement) {
    init()
    return
  }

  if (document.getElementById(SCRIPT_ID)) return
  const script = document.createElement('script')
  script.id = SCRIPT_ID
  script.src =
    'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit'
  script.async = true
  document.head.appendChild(script)
}

export function GoogleTranslate() {
  const pathname = usePathname()
  const isArabic = isArabicPath(pathname)
  const prevIsArabic = useRef(isArabic)

  useEffect(() => {
    if (!isArabic) {
      if (prevIsArabic.current) {
        setGoogleTranslateCookie(null)
        document.documentElement.lang = 'en'
        document.documentElement.dir = 'ltr'
        window.location.reload()
        return
      }
      prevIsArabic.current = false
      return
    }

    prevIsArabic.current = true
    document.documentElement.lang = 'ar'
    document.documentElement.dir = 'rtl'

    setGoogleTranslateCookie('ar')
    injectHideStyles()
    hideGoogleTranslateBar()
    loadGoogleScript()

    let elapsed = 0
    const interval = window.setInterval(() => {
      elapsed += 300
      triggerArabic()
      hideGoogleTranslateBar()
      if (elapsed >= 8000) {
        window.clearInterval(interval)
      }
    }, 300)

    const observer = new MutationObserver(() => {
      hideGoogleTranslateBar()
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['style', 'class'],
      childList: true,
      subtree: false,
    })

    // Keep users on /ar/* when clicking internal English links
    const handleInternalClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return
      }
      const target = event.target as HTMLElement | null
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null
      if (!anchor) return
      if (anchor.hasAttribute('data-lang-switch')) return
      if (anchor.hasAttribute('download')) return
      const targetAttr = anchor.getAttribute('target')
      if (targetAttr && targetAttr !== '_self') return

      const rawHref = anchor.getAttribute('href') || ''
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        return
      }

      let parsed: URL
      try {
        parsed = new URL(anchor.href, window.location.href)
      } catch {
        return
      }

      if (parsed.origin !== window.location.origin) return
      const p = parsed.pathname
      if (
        isArabicPath(p) ||
        p.startsWith('/admin') ||
        p.startsWith('/api') ||
        p.startsWith('/_next')
      ) {
        return
      }

      event.preventDefault()
      event.stopPropagation()
      const nextUrl = `${getLocalePath(p, 'ar')}${parsed.search}${parsed.hash}`
      setGoogleTranslateCookie('ar')
      // Full navigation is intentional so Google Translate cleanly translates the DOM on /ar/*
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = nextUrl
    }

    document.addEventListener('click', handleInternalClick, true)

    return () => {
      window.clearInterval(interval)
      observer.disconnect()
      document.removeEventListener('click', handleInternalClick, true)
    }
  }, [isArabic, pathname])

  return (
    <div
      id="google_translate_element"
      className="notranslate"
      translate="no"
      aria-hidden="true"
    />
  )
}
