import type { Metadata } from 'next'
import { DM_Mono, Instrument_Serif, Inter_Tight } from 'next/font/google'
import { draftMode } from 'next/headers'
import Script from 'next/script'
import React from 'react'
import { FloatingWhatsApp } from '@/components/FloatingWhatsApp'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { JsonLd } from '@/components/JsonLd'
import { LivePreviewListener } from '@/components/LivePreviewListener'
import { QuoteDrawer } from '@/components/QuoteDrawer'
import { RevealObserver } from '@/components/RevealObserver'
import { SiteShellProvider } from '@/components/SiteShellContext'
import { Toast } from '@/components/Toast'
import { getCMSSiteShell } from '@/content/globals'
import './styles/tokens.css'
import './styles/base.css'
import './styles/sections.css'

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--serif',
  display: 'swap',
})

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--sans',
  display: 'swap',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--mono',
  display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const shell = await getCMSSiteShell()
  return {
    title: 'AB Tours UAE',
    description:
      shell.defaultSeoDescription || 'AB Tours UAE — Destination Management Company',
    icons: shell.faviconUrl ? { icon: shell.faviconUrl } : undefined,
  }
}

export default async function RootLayout(props: { children: React.ReactNode }) {
  const { children } = props
  const [{ isEnabled: isDraftMode }, shell] = await Promise.all([
    draftMode(),
    getCMSSiteShell(),
  ])
  const {
    header,
    footer,
    whatsappNumber,
    replyTimeText,
    colourStyle,
    analyticsId,
    travelAgencyJsonLd,
  } = shell

  const isGtm = Boolean(analyticsId && analyticsId.startsWith('GTM-'))
  const isGa = Boolean(analyticsId && !isGtm)

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${interTight.variable} ${dmMono.variable}`}
      style={colourStyle as React.CSSProperties}
    >
      <body>
        <JsonLd data={travelAgencyJsonLd} />
        {isGtm && analyticsId ? (
          <Script id="gtm-script" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${analyticsId}');`}
          </Script>
        ) : null}
        {isGa && analyticsId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-script" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];function gtag(){dataLayer.push(arguments);}gtag('js', new Date());gtag('config', '${analyticsId}');`}
            </Script>
          </>
        ) : null}
        <SiteShellProvider>
          {isDraftMode ? <LivePreviewListener /> : null}
          <a className="sr" href="#main">
            Skip to content
          </a>
          <Header {...header} />
          <main id="main">{children}</main>
          <Footer {...footer} />
          <FloatingWhatsApp number={whatsappNumber} />
          <QuoteDrawer replyTimeText={replyTimeText} />
          <Toast />
          <RevealObserver />
        </SiteShellProvider>
      </body>
    </html>
  )
}
