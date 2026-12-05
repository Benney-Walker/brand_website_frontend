import { requestTokenRefresh } from './authApi'
import type { AuthSession } from './AuthSession'
import { clearSession, loadSession, saveSession } from './sessionStorageStore'
import { createStaffSession, isAccessTokenExpired } from './staffSession'

// Brings back the session after a page reload. An expired access token is swapped for a new one;
// the backend reloads the account on refresh, so a removed role or disabled account ends the session here.
export async function restoreSession(nowMs: number): Promise<AuthSession | null> {
  const stored = loadSession()
  if (stored === null) {
    return null
  }
  if (!isAccessTokenExpired(stored, nowMs)) {
    return stored
  }
  return refreshStoredSession(stored)
}

async function refreshStoredSession(stored: AuthSession): Promise<AuthSession | null> {
  try {
    const session = createStaffSession(await requestTokenRefresh(stored.refreshToken))
    saveSession(session)
    return session
  } catch (error) {
    console.warn('Stored session could not be refreshed, so the user must sign in again', error)
    clearSession()
    return null
  }
}
