import { ApiError } from '../api/ApiError'
import { hasErrorCode } from '../api/hasErrorCode'
import { NetworkError } from '../api/NetworkError'

const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404

export const SERVER_SET_UP_MESSAGES = {
  unreachable: 'Can’t reach the Bynex Labs server. Check your connection and try again.',
  forbidden: 'Your account doesn’t have staff access.',
  notFound: 'This setup no longer exists. Reload the list to see the latest.',
  alreadySetUp: 'Its server is already set up. Reload the list to see the latest.',
  notConfigured:
    'The Bynex Labs server isn’t ready to set up servers: its provisioning key isn’t set. Ask whoever runs it to set PROVISIONING_API_KEY.',
  unknown: 'Setting up its server didn’t work. Try again.',
} as const

// The credit union's own server explains most failures (CREDIT_UNION_BACKEND_ERROR); its
// sentence is relayed as it is.
export function serverSetUpErrorMessage(error: unknown): string {
  if (error instanceof NetworkError) {
    return SERVER_SET_UP_MESSAGES.unreachable
  }
  if (!(error instanceof ApiError)) {
    return SERVER_SET_UP_MESSAGES.unknown
  }
  if (hasErrorCode(error, 'JOB_ALREADY_PROVISIONED')) {
    return SERVER_SET_UP_MESSAGES.alreadySetUp
  }
  if (hasErrorCode(error, 'PROVISIONING_NOT_CONFIGURED')) {
    return SERVER_SET_UP_MESSAGES.notConfigured
  }
  if (error.status === HTTP_FORBIDDEN) {
    return SERVER_SET_UP_MESSAGES.forbidden
  }
  if (error.status === HTTP_NOT_FOUND) {
    return SERVER_SET_UP_MESSAGES.notFound
  }
  const message = error.body?.message
  return typeof message === 'string' && message.trim().length > 0
    ? `It didn’t work. Server said: ${message}`
    : SERVER_SET_UP_MESSAGES.unknown
}
