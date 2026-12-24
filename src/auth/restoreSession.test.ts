import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/ApiError'
import type { AuthSession } from './AuthSession'
import { restoreSession } from './restoreSession'

const SESSION: AuthSession = { email: 'kofi@bynexlabs.com', accessToken: 'access', accessTokenExpiresAtMs: 1 }

describe('restoreSession', () => {
  it('returns the session the cookie still holds', async () => {
    expect(await restoreSession(async () => SESSION)).toBe(SESSION)
  })

  it('returns null, quietly, when there is no sign-in to restore', async () => {
    const error = vi.spyOn(console, 'error')

    const restored = await restoreSession(async () => {
      throw new ApiError(401, { code: 'INVALID_REFRESH_TOKEN' })
    })

    expect(restored).toBeNull()
    expect(error).not.toHaveBeenCalled()
  })

  it('names the backend setting when the backend refuses this website address', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    const restored = await restoreSession(async () => {
      throw new ApiError(403, { code: 'ACCESS_DENIED' })
    })

    expect(restored).toBeNull()
    expect(error).toHaveBeenCalledWith(expect.stringContaining('CORS_ALLOWED_ORIGINS'), expect.any(ApiError))
  })
})
