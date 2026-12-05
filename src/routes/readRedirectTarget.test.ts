import { describe, expect, it } from 'vitest'
import { readRedirectTarget } from './readRedirectTarget'

describe('readRedirectTarget', () => {
  it('returns an internal path from router state', () => {
    expect(readRedirectTarget({ from: '/credit-unions?page=2' })).toBe('/credit-unions?page=2')
  })

  it.each([
    ['no state', null],
    ['a non-object', 'oops'],
    ['a missing path', {}],
    ['an external URL', { from: 'https://evil.example' }],
    ['a protocol-relative URL', { from: '//evil.example' }],
    ['the login page itself', { from: '/login' }],
  ])('falls back to the dashboard for %s', (_description, state) => {
    expect(readRedirectTarget(state)).toBe('/')
  })
})
