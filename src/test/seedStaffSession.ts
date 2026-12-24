import { setRefreshCookie } from './refreshCookie'

// Starts a test already signed in, as if the page had been reloaded mid-session: the browser
// holds the refresh cookie, so the refresh on load hands the page an access token.
export function seedStaffSession() {
  setRefreshCookie(true)
}
