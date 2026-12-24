import { vi } from 'vitest'
import type { MockRoute } from './MockRoute'
import { API_PATHS } from './apiPaths'
import { refreshCookieIsSet, setRefreshCookie } from './refreshCookie'
import { staffTokens } from './staffTokens'

const HTTP_OK = 200
const HTTP_NO_CONTENT = 204
const HTTP_UNAUTHORIZED = 401
const HTTP_NOT_FOUND = 404

// Answers each request from the first route whose method and path match; anything else is a 404,
// so a test fails loudly when the page calls an endpoint it didn't expect. Refresh and sign-out
// behave like the backend with the stand-in cookie, unless the test routes them itself.
export function mockApiRoutes(routes: readonly MockRoute[]) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const method = init?.method ?? 'GET'
    const route = routes.find((candidate) => candidate.method === method && url.endsWith(candidate.path))
    if (route === undefined) {
      return cookieAnswer(method, url) ?? jsonResponse(HTTP_NOT_FOUND, { status: HTTP_NOT_FOUND, message: `No mock for ${method} ${url}` })
    }
    if (method === 'POST' && url.endsWith(API_PATHS.login) && route.status === HTTP_OK) {
      setRefreshCookie(true)
    }
    return jsonResponse(route.status, route.body)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function cookieAnswer(method: string, url: string): Response | null {
  if (method !== 'POST') {
    return null
  }
  if (url.endsWith(API_PATHS.refresh)) {
    return refreshCookieIsSet()
      ? jsonResponse(HTTP_OK, staffTokens())
      : jsonResponse(HTTP_UNAUTHORIZED, { status: HTTP_UNAUTHORIZED, message: 'Invalid refresh token', code: 'INVALID_REFRESH_TOKEN' })
  }
  if (url.endsWith(API_PATHS.logout)) {
    setRefreshCookie(false)
    return jsonResponse(HTTP_NO_CONTENT, null)
  }
  return null
}

function jsonResponse(status: number, body: unknown): Response {
  // A 204 can't carry a body.
  return new Response(status === HTTP_NO_CONTENT ? null : JSON.stringify(body), { status })
}
