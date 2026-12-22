import type { AccessTokenClaims } from './AccessTokenClaims'
import { InvalidAccessTokenError } from './InvalidAccessTokenError'

// The backend checks hasAuthority("ADMIN"): the raw name, no ROLE_ prefix.
const ADMIN_AUTHORITY = 'ADMIN'
const JWT_PART_COUNT = 3
const PAYLOAD_PART_INDEX = 1
const BASE64_BLOCK_LENGTH = 4
const MILLIS_PER_SECOND = 1000

// Reads the claims without checking the signature: the browser never holds the signing secret.
// The result only drives display and routing. The backend verifies every token it receives.
export function readAccessTokenClaims(accessToken: string): AccessTokenClaims {
  const parts = accessToken.split('.')
  if (parts.length !== JWT_PART_COUNT) {
    throw new InvalidAccessTokenError('Access token is not a JWT')
  }
  return toClaims(parsePayload(parts[PAYLOAD_PART_INDEX]))
}

export function hasAdminRole(claims: AccessTokenClaims): boolean {
  return claims.roles.includes(ADMIN_AUTHORITY)
}

export function expiryTimeMs(claims: AccessTokenClaims): number {
  return claims.exp * MILLIS_PER_SECOND
}

function parsePayload(encodedPayload: string): unknown {
  try {
    return JSON.parse(decodeBase64Url(encodedPayload))
  } catch (error) {
    throw new InvalidAccessTokenError('Access token payload is not valid JSON', { cause: error })
  }
}

function toClaims(payload: unknown): AccessTokenClaims {
  if (typeof payload !== 'object' || payload === null) {
    throw new InvalidAccessTokenError('Access token payload is not an object')
  }
  const { sub, roles, exp } = payload as Record<string, unknown>
  if (typeof sub !== 'string' || typeof exp !== 'number') {
    throw new InvalidAccessTokenError('Access token is missing its subject or expiry')
  }
  return { sub, exp, roles: readRoles(roles) }
}

function readRoles(roles: unknown): readonly string[] {
  if (!Array.isArray(roles)) {
    return []
  }
  return roles.filter((role): role is string => typeof role === 'string')
}

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, '+').replace(/_/g, '/')
  const padded = base64.padEnd(Math.ceil(base64.length / BASE64_BLOCK_LENGTH) * BASE64_BLOCK_LENGTH, '=')
  const bytes = Uint8Array.from(atob(padded), (character) => character.charCodeAt(0))
  // Decoded as UTF-8 so non-ASCII characters in claims survive.
  return new TextDecoder().decode(bytes)
}
