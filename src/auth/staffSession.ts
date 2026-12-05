import { expiryTimeMs, hasAdminRole, readAccessTokenClaims } from './accessTokenReader'
import type { AuthSession } from './AuthSession'
import type { AuthTokensResponse } from './AuthTokensResponse'
import { NotStaffAccountError } from './NotStaffAccountError'

// Treats a token as expired slightly early so a request never leaves with a token that dies in flight.
const EXPIRY_SAFETY_MARGIN_MS = 30_000

export function createStaffSession(tokens: AuthTokensResponse): AuthSession {
  const claims = readAccessTokenClaims(tokens.accessToken)
  if (!hasAdminRole(claims)) {
    throw new NotStaffAccountError()
  }
  return {
    email: claims.sub,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    accessTokenExpiresAtMs: expiryTimeMs(claims),
  }
}

export function isAccessTokenExpired(session: AuthSession, nowMs: number): boolean {
  return nowMs >= session.accessTokenExpiresAtMs - EXPIRY_SAFETY_MARGIN_MS
}
