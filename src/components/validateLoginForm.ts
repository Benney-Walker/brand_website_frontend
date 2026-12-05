import type { LoginFormErrors } from './LoginFormErrors'

// Deliberately loose: the backend is the real check. This only catches obvious typos before a round trip.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const LOGIN_FORM_MESSAGES = {
  emailMissing: 'Enter your email address.',
  emailInvalid: 'Enter an email address in the format name@example.com.',
  passwordMissing: 'Enter your password.',
} as const

export function validateLoginForm(email: string, password: string): LoginFormErrors {
  return {
    email: validateEmail(email.trim()),
    password: password.length === 0 ? LOGIN_FORM_MESSAGES.passwordMissing : undefined,
  }
}

export function hasLoginFormErrors(errors: LoginFormErrors): boolean {
  return errors.email !== undefined || errors.password !== undefined
}

function validateEmail(email: string): string | undefined {
  if (email.length === 0) {
    return LOGIN_FORM_MESSAGES.emailMissing
  }
  if (!EMAIL_PATTERN.test(email)) {
    return LOGIN_FORM_MESSAGES.emailInvalid
  }
  return undefined
}
