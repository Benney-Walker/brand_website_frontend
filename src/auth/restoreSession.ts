import { hasErrorCode } from '../api/hasErrorCode'
import type { AuthSession } from './AuthSession'

// Runs once when the page loads: the access token lives only in memory, so a reload asks the
// backend for a new one with the cookie. No cookie, or an expired one, simply means signed out.
export async function restoreSession(renewSession: () => Promise<AuthSession>): Promise<AuthSession | null> {
  try {
    return await renewSession()
  } catch (error) {
    if (hasErrorCode(error, 'ACCESS_DENIED')) {
      console.error(
        'The backend refused this website address. Add it to CORS_ALLOWED_ORIGINS on the backend.',
        error,
      )
    } else if (!hasErrorCode(error, 'INVALID_REFRESH_TOKEN')) {
      console.warn('The session could not be restored, so the user must sign in again', error)
    }
    return null
  }
}
