import type { AuthSession } from './AuthSession'

const SESSION_STORAGE_KEY = 'bynex.staffConsole.session'

// sessionStorage, not localStorage: the session ends when the tab closes, which shortens
// the window in which a token left on a shared office computer can be reused.
export function saveSession(session: AuthSession): void {
  window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session))
}

export function loadSession(): AuthSession | null {
  const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY)
  if (stored === null) {
    return null
  }
  const session = parseSession(stored)
  if (session === null) {
    console.warn('Discarding an unreadable stored session')
    clearSession()
  }
  return session
}

export function clearSession(): void {
  window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
}

function parseSession(stored: string): AuthSession | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(stored)
  } catch (error) {
    console.warn('Stored session is not valid JSON', error)
    return null
  }
  return isAuthSession(parsed) ? parsed : null
}

function isAuthSession(value: unknown): value is AuthSession {
  if (typeof value !== 'object' || value === null) {
    return false
  }
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.email === 'string' &&
    typeof candidate.accessToken === 'string' &&
    typeof candidate.refreshToken === 'string' &&
    typeof candidate.accessTokenExpiresAtMs === 'number'
  )
}
