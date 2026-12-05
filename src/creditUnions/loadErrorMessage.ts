import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'

const HTTP_FORBIDDEN = 403

export const LOAD_ERROR_MESSAGES = {
  unreachable: "Can't reach the server. Check your connection and try again.",
  forbidden: "Your account doesn't have staff access.",
  serverProblem: "The credit unions couldn't be loaded. Try again in a moment.",
} as const

export function loadErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return LOAD_ERROR_MESSAGES.unreachable
  }
  if (error instanceof ApiError && error.status === HTTP_FORBIDDEN) {
    return LOAD_ERROR_MESSAGES.forbidden
  }
  return LOAD_ERROR_MESSAGES.serverProblem
}
