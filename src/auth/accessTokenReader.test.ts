import { describe, expect, it } from 'vitest'
import { makeAccessToken } from '../test/makeAccessToken'
import { expiryTimeMs, hasAdminRole, readAccessTokenClaims } from './accessTokenReader'
import { InvalidAccessTokenError } from './InvalidAccessTokenError'

const EXPIRY_SECONDS = 1_765_000_000

describe('readAccessTokenClaims', () => {
  it('reads the subject, roles and expiry', () => {
    const token = makeAccessToken({ sub: 'kofi@bynexlabs.com', roles: ['ADMIN'], exp: EXPIRY_SECONDS })

    expect(readAccessTokenClaims(token)).toEqual({
      sub: 'kofi@bynexlabs.com',
      roles: ['ADMIN'],
      exp: EXPIRY_SECONDS,
    })
  })

  it('keeps non-ASCII characters in claims', () => {
    const token = makeAccessToken({ sub: 'ɛsi@bynexlabs.com', roles: [], exp: EXPIRY_SECONDS })

    expect(readAccessTokenClaims(token).sub).toBe('ɛsi@bynexlabs.com')
  })

  it('treats missing roles as no roles', () => {
    const token = makeAccessToken({ sub: 'kofi@bynexlabs.com', exp: EXPIRY_SECONDS })

    expect(readAccessTokenClaims(token).roles).toEqual([])
  })

  it('rejects a string that is not a JWT', () => {
    expect(() => readAccessTokenClaims('not-a-token')).toThrow(InvalidAccessTokenError)
  })

  it('rejects a token without an expiry', () => {
    const token = makeAccessToken({ sub: 'kofi@bynexlabs.com', roles: [] })

    expect(() => readAccessTokenClaims(token)).toThrow(InvalidAccessTokenError)
  })
})

describe('hasAdminRole', () => {
  it('is true only for ADMIN', () => {
    expect(hasAdminRole({ sub: 'a@b.co', roles: ['ADMIN'], exp: EXPIRY_SECONDS })).toBe(true)
    expect(hasAdminRole({ sub: 'a@b.co', roles: ['ROLE_CLIENT'], exp: EXPIRY_SECONDS })).toBe(false)
    // The old prefixed name is not the backend's authority any more.
    expect(hasAdminRole({ sub: 'a@b.co', roles: ['ROLE_ADMIN'], exp: EXPIRY_SECONDS })).toBe(false)
  })
})

describe('expiryTimeMs', () => {
  it('converts the expiry to milliseconds', () => {
    expect(expiryTimeMs({ sub: 'a@b.co', roles: [], exp: EXPIRY_SECONDS })).toBe(EXPIRY_SECONDS * 1000)
  })
})
