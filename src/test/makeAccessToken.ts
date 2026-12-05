const UNSIGNED_HEADER = { alg: 'HS256', typ: 'JWT' }
const FAKE_SIGNATURE = 'test-signature'

// Builds a JWT-shaped string; the website never checks signatures, so a fake one is enough.
export function makeAccessToken(claims: Record<string, unknown>): string {
  return `${encodeSegment(UNSIGNED_HEADER)}.${encodeSegment(claims)}.${FAKE_SIGNATURE}`
}

function encodeSegment(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value))
  const binary = Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
