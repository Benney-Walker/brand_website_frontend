import { expiryTimeMs, readAccessTokenClaims } from './accessTokenReader'
import type { AuthSession } from './AuthSession'
import type { AuthTokensResponse } from './AuthTokensResponse'

// Treats a token as expired slightly early so a request never leaves with a token that dies in flight.
const EXPIRY_SAFETY_MARGIN_MS = 30_000

// No role check here (Ben, 17 Dec): the backend allows only ADMIN on every console route.
export function createStaffSession(tokens: AuthTokensResponse): AuthSession {
  const claims = readAccessTokenClaims(tokens.accessToken)
  return {
    email: claims.sub,
    accessToken: tokens.accessToken,
    accessTokenExpiresAtMs: expiryTimeMs(claims),
  }
}

export function isAccessTokenExpired(session: AuthSession, nowMs: number): boolean {
  return nowMs >= session.accessTokenExpiresAtMs - EXPIRY_SAFETY_MARGIN_MS
}
