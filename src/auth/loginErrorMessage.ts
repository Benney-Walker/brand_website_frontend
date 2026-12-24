import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'

const HTTP_BAD_REQUEST = 400
const HTTP_SERVER_ERROR_MIN = 500

export const LOGIN_MESSAGES = {
  wrongCredentials: "That email and password don't match. Check them and try again.",
  accountInactive: 'This account is turned off. Ask a Bynex Labs administrator to turn it back on.',
  invalidInput: 'Check the email and password, then try again.',
  unreachable: "Can't reach the server. Check your connection and try again.",
  serverProblem: 'The server ran into a problem. Try again in a moment.',
  unknown: "Sign-in didn't work. Try again.",
} as const

const MESSAGES_BY_CODE: Readonly<Record<string, string>> = {
  INVALID_CREDENTIALS: LOGIN_MESSAGES.wrongCredentials,
  ACCOUNT_NOT_ACTIVE: LOGIN_MESSAGES.accountInactive,
}

export function loginErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return LOGIN_MESSAGES.unreachable
  }
  if (!(error instanceof ApiError)) {
    return LOGIN_MESSAGES.unknown
  }
  if (error.code !== null && error.code in MESSAGES_BY_CODE) {
    return MESSAGES_BY_CODE[error.code]
  }
  if (error.status === HTTP_BAD_REQUEST) {
    return LOGIN_MESSAGES.invalidInput
  }
  if (error.status >= HTTP_SERVER_ERROR_MIN) {
    return LOGIN_MESSAGES.serverProblem
  }
  return LOGIN_MESSAGES.unknown
}
