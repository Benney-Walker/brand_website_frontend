import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'

const HTTP_NOT_FOUND = 404

export const DEVICE_LOAD_MESSAGES = {
  unreachable: "Can't reach the server. Check your connection and try again.",
  missing: 'This credit union no longer exists.',
  serverProblem: "The devices couldn't be loaded. Try again in a moment.",
} as const

export function deviceLoadErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return DEVICE_LOAD_MESSAGES.unreachable
  }
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) {
    return DEVICE_LOAD_MESSAGES.missing
  }
  return DEVICE_LOAD_MESSAGES.serverProblem
}
