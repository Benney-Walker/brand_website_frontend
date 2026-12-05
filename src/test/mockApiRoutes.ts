import { vi } from 'vitest'
import type { MockRoute } from './MockRoute'

const HTTP_NOT_FOUND = 404

// Answers each request from the first route whose method and path match; anything else is a 404,
// so a test fails loudly when the page calls an endpoint it didn't expect.
export function mockApiRoutes(routes: readonly MockRoute[]) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input)
    const method = init?.method ?? 'GET'
    const route = routes.find((candidate) => candidate.method === method && url.endsWith(candidate.path))
    if (route === undefined) {
      return new Response(JSON.stringify({ status: HTTP_NOT_FOUND, message: `No mock for ${method} ${url}` }), {
        status: HTTP_NOT_FOUND,
      })
    }
    return new Response(JSON.stringify(route.body), { status: route.status })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}
