import { saveSession } from '../auth/sessionStorageStore'
import { futureExpirySeconds, STAFF_EMAIL } from './staffTokens'

const MILLIS_PER_SECOND = 1000

// Starts a test already signed in, as if the page had been reloaded mid-session.
export function seedStaffSession() {
  saveSession({
    email: STAFF_EMAIL,
    accessToken: 'stored-access',
    refreshToken: 'stored-refresh',
    accessTokenExpiresAtMs: futureExpirySeconds() * MILLIS_PER_SECOND,
  })
}
