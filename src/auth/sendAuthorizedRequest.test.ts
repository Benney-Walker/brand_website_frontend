import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/ApiError'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { futureExpirySeconds } from '../test/staffTokens'
import type { AuthSession } from './AuthSession'
import type { SessionAccess } from './SessionAccess'
import { SessionExpiredError } from './SessionExpiredError'
import { sendAuthorizedRequest } from './sendAuthorizedRequest'

const LIST_PATH = '/api/v1/credit-unions'
const MILLIS_PER_SECOND = 1000

function sessionWithToken(accessToken: string, expiresAtMs = futureExpirySeconds() * MILLIS_PER_SECOND): AuthSession {
  return { email: 'kofi@bynexlabs.com', accessToken, accessTokenExpiresAtMs: expiresAtMs }
}

function sessionAccessWith(session: AuthSession | null, renewed: AuthSession | Error = sessionWithToken('renewed-access')) {
  let current = session
  const access = {
    getSession: () => current,
    renewSession: vi.fn(async () => {
      if (renewed instanceof Error) {
        throw renewed
      }
      current = renewed
      return renewed
    }),
    endSession: vi.fn(() => {
      current = null
    }),
    // Lets a test stand in for another request that renewed the token meanwhile.
    setCurrent: (next: AuthSession) => {
      current = next
    },
  }
  return access satisfies SessionAccess
}

function authorizationHeaders(fetchMock: ReturnType<typeof vi.fn>): (string | undefined)[] {
  return fetchMock.mock.calls.map((call) => ((call[1] as RequestInit).headers as Record<string, string>).Authorization)
}

function listAnswering(...statuses: number[]) {
  let call = 0
  const fetchMock = vi.fn(async () => {
    const status = statuses[Math.min(call, statuses.length - 1)]
    call += 1
    return new Response(status === 200 ? '[]' : '{}', { status })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('sendAuthorizedRequest', () => {
  it('sends the access token as a Bearer header, without cookies', async () => {
    const fetchMock = mockApiRoutes([{ method: 'GET', path: LIST_PATH, status: 200, body: [] }])

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, sessionAccessWith(sessionWithToken('valid-access')))

    expect(authorizationHeaders(fetchMock)).toEqual(['Bearer valid-access'])
    expect(fetchMock.mock.calls[0][1]).toEqual(expect.objectContaining({ credentials: 'same-origin' }))
  })

  it('renews the session once after a 401 and retries with the new token', async () => {
    const fetchMock = listAnswering(401, 200)
    const access = sessionAccessWith(sessionWithToken('old-access'))

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)

    expect(access.renewSession).toHaveBeenCalledTimes(1)
    expect(authorizationHeaders(fetchMock)).toEqual(['Bearer old-access', 'Bearer renewed-access'])
  })

  it('uses a token another request already renewed instead of refreshing again', async () => {
    const access = sessionAccessWith(sessionWithToken('old-access'))
    let call = 0
    const fetchMock = vi.fn(async () => {
      call += 1
      if (call === 1) {
        access.setCurrent(sessionWithToken('fresh-from-elsewhere'))
        return new Response('{}', { status: 401 })
      }
      return new Response('[]', { status: 200 })
    })
    vi.stubGlobal('fetch', fetchMock)

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)

    expect(access.renewSession).not.toHaveBeenCalled()
    expect(authorizationHeaders(fetchMock)).toEqual(['Bearer old-access', 'Bearer fresh-from-elsewhere'])
  })

  it('renews a token that is about to expire before sending', async () => {
    const fetchMock = listAnswering(200)
    const access = sessionAccessWith(sessionWithToken('expiring-access', Date.now()))

    await sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)

    expect(access.renewSession).toHaveBeenCalledTimes(1)
    expect(authorizationHeaders(fetchMock)).toEqual(['Bearer renewed-access'])
  })

  it('ends the session when the renewal is refused', async () => {
    listAnswering(401)
    const access = sessionAccessWith(sessionWithToken('old-access'), new ApiError(401, { code: 'INVALID_REFRESH_TOKEN' }))

    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)).rejects.toBeInstanceOf(
      SessionExpiredError,
    )
    expect(access.endSession).toHaveBeenCalled()
  })

  it('ends the session when even a renewed token is refused', async () => {
    listAnswering(401, 401)
    const access = sessionAccessWith(sessionWithToken('old-access'))

    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)).rejects.toBeInstanceOf(
      SessionExpiredError,
    )
    expect(access.endSession).toHaveBeenCalled()
  })

  it('passes other errors through unchanged', async () => {
    listAnswering(500)
    const access = sessionAccessWith(sessionWithToken('valid-access'))

    await expect(sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, access)).rejects.toMatchObject({ status: 500 })
    expect(access.renewSession).not.toHaveBeenCalled()
  })

  it('refuses to send without a session', async () => {
    const fetchMock = listAnswering(200)

    await expect(
      sendAuthorizedRequest({ method: 'GET', path: LIST_PATH }, sessionAccessWith(null)),
    ).rejects.toBeInstanceOf(SessionExpiredError)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
