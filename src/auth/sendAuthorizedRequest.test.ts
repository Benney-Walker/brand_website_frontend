import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/ApiError'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { futureExpirySeconds, staffTokens } from '../test/staffTokens'
import type { AuthSession } from './AuthSession'
import type { SessionAccess } from './SessionAccess'
import { SessionExpiredError } from './SessionExpiredError'
import { sendAuthorizedRequest } from './sendAuthorizedRequest'

const LIST_PATH = '/api/v1/admin/credit-unions'
const REFRESH_PATH = '/api/v1/auth/refresh'
const MILLIS_PER_SECOND = 1000

function sessionAccessWith(session: AuthSession | null) {
  let current = session
  const access: SessionAccess = {
    getSession: () => current,
    replaceSession: vi.fn((next: AuthSession) => {
      current = next
    }),
    endSession: vi.fn(() => {
      current = null
    }),
  }
  return access
}

function validSession(): AuthSession {
  return {
    email: 'kofi@bynexlabs.com',
    accessToken: 'valid-access',
    refreshToken: 'valid-refresh',
    accessTokenExpiresAtMs: futureExpirySeconds() * MILLIS_PER_SECOND,
  }
}

function authorizationHeaderOf(call: unknown[]): string | undefined {
  const init = call[1] as RequestInit
  return (init.headers as Record<string, string>).Authorization
}

describe('sendAuthorizedRequest', () => {
  it('sends the access token as a Bearer header', async () => {
    const fetchMock = mockApiRoutes([{ method: 'GET', path: LIST_PATH, status: 200, body: [] }])

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, sessionAccessWith(validSession()))

    expect(authorizationHeaderOf(fetchMock.mock.calls[0])).toBe('Bearer valid-access')
  })

  it('renews the session once after a 401 and retries with the new token', async () => {
    const renewedTokens = staffTokens(['ROLE_ADMIN'], 'renewed-refresh')
    let listCalls = 0
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      if (String(input).endsWith(REFRESH_PATH)) {
        return new Response(JSON.stringify(renewedTokens), { status: 200 })
      }
      listCalls += 1
      return listCalls === 1 ? new Response('{}', { status: 401 }) : new Response('[]', { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const access = sessionAccessWith(validSession())

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)

    expect(access.replaceSession).toHaveBeenCalledOnce()
    expect(authorizationHeaderOf(fetchMock.mock.calls[2])).toBe(`Bearer ${renewedTokens.accessToken}`)
  })

  it('renews an expired token before sending', async () => {
    const fetchMock = mockApiRoutes([
      { method: 'POST', path: REFRESH_PATH, status: 200, body: staffTokens() },
      { method: 'GET', path: LIST_PATH, status: 200, body: [] },
    ])
    const access = sessionAccessWith({ ...validSession(), accessTokenExpiresAtMs: 0 })

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)

    expect(String(fetchMock.mock.calls[0][0])).toContain(REFRESH_PATH)
    expect(access.replaceSession).toHaveBeenCalledOnce()
  })

  it('ends the session when the renewal is refused', async () => {
    mockApiRoutes([
      { method: 'GET', path: LIST_PATH, status: 401, body: {} },
      { method: 'POST', path: REFRESH_PATH, status: 401, body: { code: 'INVALID_TOKEN' } },
    ])
    const access = sessionAccessWith(validSession())

    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)).rejects.toBeInstanceOf(
      SessionExpiredError,
    )
    expect(access.endSession).toHaveBeenCalledOnce()
  })

  it('ends the session when even a renewed token is refused', async () => {
    mockApiRoutes([
      { method: 'GET', path: LIST_PATH, status: 401, body: {} },
      { method: 'POST', path: REFRESH_PATH, status: 200, body: staffTokens() },
    ])
    const access = sessionAccessWith(validSession())

    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)).rejects.toBeInstanceOf(
      SessionExpiredError,
    )
    expect(access.endSession).toHaveBeenCalledOnce()
  })

  it('passes other errors through unchanged', async () => {
    mockApiRoutes([{ method: 'GET', path: LIST_PATH, status: 500, body: { message: 'boom' } }])

    await expect(
      sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, sessionAccessWith(validSession())),
    ).rejects.toBeInstanceOf(ApiError)
  })

  it('refuses to send without a session', async () => {
    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, sessionAccessWith(null))).rejects.toBeInstanceOf(
      SessionExpiredError,
    )
  })
})
