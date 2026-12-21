import { type NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl

  if (pathname === '/ar' || pathname.startsWith('/ar/')) {
    const targetPath = pathname === '/ar' ? '/' : pathname.slice(3) || '/'
    const url = request.nextUrl.clone()
    url.pathname = targetPath
    url.search = search

    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-site-lang', 'ar')

    return NextResponse.rewrite(url, {
      request: {
        headers: requestHeaders,
      },
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/ar', '/ar/:path*'],
}
