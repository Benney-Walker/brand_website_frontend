import { ApiError } from '../api/ApiError'
import type { RegistrationFailure } from './registration/RegistrationFailure'
import { mapRegistrationError } from './registration/mapRegistrationError'

const HTTP_BAD_REQUEST = 400

// The edit endpoint takes a flat {unionName, mainBranchName, backendBaseUrl, passwordResetUrl} body, so its validation paths have no
// "creditUnion." prefix. They are renamed to the form's field names; everything else (taken
// name or address, invalid URL, network) is handled exactly as in registration.
const FIELD_PATH_PREFIX = 'creditUnion.'

export function mapEditError(error: unknown): RegistrationFailure {
  if (error instanceof ApiError && error.status === HTTP_BAD_REQUEST && isFieldMessageMap(error.body?.message)) {
    const prefixed = Object.fromEntries(
      Object.entries(error.body.message).map(([path, message]) => [`${FIELD_PATH_PREFIX}${path}`, message]),
    )
    return mapRegistrationError(new ApiError(error.status, { ...error.body, message: prefixed }))
  }
  return mapRegistrationError(error)
}

function isFieldMessageMap(message: unknown): message is Readonly<Record<string, string>> {
  return typeof message === 'object' && message !== null
}
