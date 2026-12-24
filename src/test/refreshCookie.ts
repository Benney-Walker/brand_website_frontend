// Stands in for the browser's HttpOnly refresh-token cookie, which tests can't see either.
// mockApiRoutes answers the sign-in calls from it unless a test gives its own route.
let hasRefreshCookie = false

export function setRefreshCookie(isPresent: boolean): void {
  hasRefreshCookie = isPresent
}

export function refreshCookieIsSet(): boolean {
  return hasRefreshCookie
}
