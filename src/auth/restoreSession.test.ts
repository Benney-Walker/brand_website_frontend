import { describe, expect, it } from 'vitest'
import { makeAccessToken } from '../test/makeAccessToken'
import { mockFetchResponse } from '../test/mockFetchResponse'
import type { AuthSession } from './AuthSession'
import { restoreSession } from './restoreSession'
import { loadSession, saveSession } from './sessionStorageStore'

const NOW_MS = 1_765_000_000_000
const ONE_HOUR_MS = 3_600_000
const ONE_HOUR_SECONDS = 3_600

function storedSession(accessTokenExpiresAtMs: number): AuthSession {
  return {
    email: 'kofi@bynexlabs.com',
    accessToken: 'stored-access',
    refreshToken: 'stored-refresh',
    accessTokenExpiresAtMs,
  }
}

describe('restoreSession', () => {
  it('returns null when nothing is stored', async () => {
    expect(await restoreSession(NOW_MS)).toBeNull()
  })

  it('returns a stored session whose access token is still valid, without calling the server', async () => {
    const fetchMock = mockFetchResponse(500, {})
    saveSession(storedSession(NOW_MS + ONE_HOUR_MS))

    expect(await restoreSession(NOW_MS)).toEqual(storedSession(NOW_MS + ONE_HOUR_MS))
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('refreshes an expired session and stores the new tokens', async () => {
    saveSession(storedSession(NOW_MS - ONE_HOUR_MS))
    const newExpirySeconds = NOW_MS / 1000 + ONE_HOUR_SECONDS
    const fetchMock = mockFetchResponse(200, {
      accessToken: makeAccessToken({ sub: 'kofi@bynexlabs.com', roles: ['ROLE_ADMIN'], exp: newExpirySeconds }),
      refreshToken: 'new-refresh',
      tokenType: 'Bearer',
      accessTokenExpiresInSeconds: 900,
    })

    const restored = await restoreSession(NOW_MS)

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/auth/refresh',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ refreshToken: 'stored-refresh' }) }),
    )
    expect(restored?.refreshToken).toBe('new-refresh')
    expect(loadSession()?.refreshToken).toBe('new-refresh')
  })

  it('clears the session when the refresh is refused', async () => {
    saveSession(storedSession(NOW_MS - ONE_HOUR_MS))
    mockFetchResponse(401, { status: 401, message: 'Refresh token is invalid or expired', code: 'INVALID_TOKEN' })

    expect(await restoreSession(NOW_MS)).toBeNull()
    expect(loadSession()).toBeNull()
  })

  it('clears the session when the account lost its staff role', async () => {
    saveSession(storedSession(NOW_MS - ONE_HOUR_MS))
    mockFetchResponse(200, {
      accessToken: makeAccessToken({ sub: 'kofi@bynexlabs.com', roles: ['ROLE_CLIENT'], exp: NOW_MS / 1000 + 900 }),
      refreshToken: 'new-refresh',
      tokenType: 'Bearer',
      accessTokenExpiresInSeconds: 900,
    })

    expect(await restoreSession(NOW_MS)).toBeNull()
    expect(loadSession()).toBeNull()
  })

  it('discards unreadable stored data', async () => {
    window.sessionStorage.setItem('bynex.staffConsole.session', '{not json')

    expect(await restoreSession(NOW_MS)).toBeNull()
    expect(window.sessionStorage.getItem('bynex.staffConsole.session')).toBeNull()
  })
})
