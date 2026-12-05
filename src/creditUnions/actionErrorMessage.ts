import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'

const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404

export const ACTION_MESSAGES = {
  unreachable: "Can't reach the server, so nothing was changed. Check your connection and try again.",
  forbidden: "Your account doesn't have staff access.",
  notFound: 'It no longer exists. Reload the page to see the latest list.',
  unknown: "That didn't work, and nothing was changed. Try again.",
} as const

// For actions with no form fields to point at: rotating the setup code and releasing a device.
export function actionErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return ACTION_MESSAGES.unreachable
  }
  if (error instanceof ApiError && error.status === HTTP_FORBIDDEN) {
    return ACTION_MESSAGES.forbidden
  }
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) {
    return ACTION_MESSAGES.notFound
  }
  return ACTION_MESSAGES.unknown
}
