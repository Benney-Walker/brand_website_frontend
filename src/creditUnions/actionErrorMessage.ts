import { ApiError } from '../api/ApiError'
import { hasErrorCode } from '../api/hasErrorCode'
import { NetworkError } from '../api/NetworkError'

const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404

export const ACTION_MESSAGES = {
  unreachable: "Can't reach the server, so nothing was changed. Check your connection and try again.",
  forbidden: "Your account doesn't have staff access.",
  notFound: 'It no longer exists. Reload the page to see the latest list.',
  notSetUp: "Its server isn't set up yet, so nothing was changed. Set it up from Server setups first.",
  unknown: "That didn't work, and nothing was changed. Try again.",
} as const

// For actions with no form fields to point at: a new setup code, activating, deactivating and
// releasing a device.
export function actionErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return ACTION_MESSAGES.unreachable
  }
  if (hasErrorCode(error, 'CREDIT_UNION_NOT_PROVISIONED')) {
    return ACTION_MESSAGES.notSetUp
  }
  if (error instanceof ApiError && error.status === HTTP_FORBIDDEN) {
    return ACTION_MESSAGES.forbidden
  }
  if (error instanceof ApiError && error.status === HTTP_NOT_FOUND) {
    return ACTION_MESSAGES.notFound
  }
  return ACTION_MESSAGES.unknown
}
