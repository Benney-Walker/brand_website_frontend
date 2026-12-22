import type { Mock } from 'vitest'

// The JSON body of the first request sent with this method to a URL ending in this path.
export function requestBody(fetchMock: Mock, method: string, path: string): unknown {
  const call = fetchMock.mock.calls.find(
    ([input, init]) => String(input).endsWith(path) && ((init as RequestInit | undefined)?.method ?? 'GET') === method,
  )
  if (call === undefined) {
    throw new Error(`No ${method} request to ${path}`)
  }
  return JSON.parse(String((call[1] as RequestInit).body))
}
