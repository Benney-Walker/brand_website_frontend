import { describe, expect, it } from 'vitest'
import { hasLoginFormErrors, LOGIN_FORM_MESSAGES, validateLoginForm } from './validateLoginForm'

describe('validateLoginForm', () => {
  it('accepts a valid email and any non-empty password', () => {
    const errors = validateLoginForm('  kofi@bynexlabs.com ', 'x')

    expect(hasLoginFormErrors(errors)).toBe(false)
  })

  it('asks for both fields when empty', () => {
    expect(validateLoginForm('', '')).toEqual({
      email: LOGIN_FORM_MESSAGES.emailMissing,
      password: LOGIN_FORM_MESSAGES.passwordMissing,
    })
  })

  it('flags an email without a domain', () => {
    expect(validateLoginForm('kofi@', 'secret').email).toBe(LOGIN_FORM_MESSAGES.emailInvalid)
  })
})
