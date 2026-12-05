import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'
import { NotStaffAccountError } from './NotStaffAccountError'

const HTTP_BAD_REQUEST = 400
const HTTP_UNAUTHORIZED = 401
const HTTP_FORBIDDEN = 403
const HTTP_SERVER_ERROR_MIN = 500

export const LOGIN_MESSAGES = {
  wrongCredentials: "That email and password don't match. Check them and try again.",
  accountInactive: 'This account is turned off. Ask a Bynex Labs administrator to turn it back on.',
  notStaff: "This account doesn't have staff access. Sign in with a Bynex Labs staff account.",
  invalidInput: 'Check the email and password, then try again.',
  unreachable: "Can't reach the server. Check your connection and try again.",
  serverProblem: 'The server ran into a problem. Try again in a moment.',
  unknown: "Sign-in didn't work. Try again.",
} as const

export function loginErrorMessage(error: unknown): string {
  if (error instanceof NotStaffAccountError) {
    return LOGIN_MESSAGES.notStaff
  }
  if (error instanceof NetworkError) {
    return LOGIN_MESSAGES.unreachable
  }
  if (error instanceof ApiError) {
    return messageForStatus(error.status)
  }
  return LOGIN_MESSAGES.unknown
}

function messageForStatus(status: number): string {
  if (status === HTTP_UNAUTHORIZED) {
    return LOGIN_MESSAGES.wrongCredentials
  }
  if (status === HTTP_FORBIDDEN) {
    return LOGIN_MESSAGES.accountInactive
  }
  if (status === HTTP_BAD_REQUEST) {
    return LOGIN_MESSAGES.invalidInput
  }
  if (status >= HTTP_SERVER_ERROR_MIN) {
    return LOGIN_MESSAGES.serverProblem
  }
  return LOGIN_MESSAGES.unknown
}
