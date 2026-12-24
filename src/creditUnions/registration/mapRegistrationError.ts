import { ApiError } from '../../api/ApiError'
import { NetworkError } from '../../api/NetworkError'
import type { RegistrationFailure } from './RegistrationFailure'
import type { RegistrationField } from './RegistrationField'
import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import { EMPTY_REGISTRATION_VALUES } from './registrationSteps'

const HTTP_BAD_REQUEST = 400
const HTTP_FORBIDDEN = 403
const HTTP_NOT_FOUND = 404
const HTTP_CONFLICT = 409

export const REGISTRATION_MESSAGES = {
  nameTaken: 'Another credit union already has this name.',
  urlTaken: 'Another credit union already uses this server address. Each credit union needs its own.',
  urlInvalid: 'Enter a full address starting with https://.',
  resetUrlInvalid: 'Enter the full address of its password reset website, starting with https://, with nothing after ? or #.',
  emailTaken: 'An account already uses this email. Enter a different one.',
  conflict: 'Another credit union already uses some of these details.',
  forbidden: 'Your account doesn’t have staff access.',
  notFound: 'This credit union no longer exists. Go back to the list to see the latest.',
  unreachable: 'Can’t reach the Bynex Labs server. Check your connection and try again.',
  invalidInput: 'Some details weren’t accepted. Check the highlighted fields.',
  unknown: 'That didn’t go through, and nothing was saved. Try again.',
} as const

const KNOWN_FIELDS = new Set<string>(Object.keys(EMPTY_REGISTRATION_VALUES))

// Codes that point at one field (company backend D.5). Other 400s and 409s show the server's
// own sentence, which names the problem.
const FIELD_ERRORS_BY_CODE: Readonly<Record<string, RegistrationFieldErrors>> = {
  CREDIT_UNION_NAME_TAKEN: { 'creditUnion.unionName': REGISTRATION_MESSAGES.nameTaken },
  BACKEND_URL_TAKEN: { 'creditUnion.backendBaseUrl': REGISTRATION_MESSAGES.urlTaken },
  INVALID_BACKEND_URL: { 'creditUnion.backendBaseUrl': REGISTRATION_MESSAGES.urlInvalid },
  INVALID_PASSWORD_RESET_URL: { 'creditUnion.passwordResetUrl': REGISTRATION_MESSAGES.resetUrlInvalid },
  EMAIL_ALREADY_REGISTERED: { 'administrator.email': REGISTRATION_MESSAGES.emailTaken },
}

// Used for registering and for editing: both send the same credit union details.
export function mapRegistrationError(error: unknown): RegistrationFailure {
  if (error instanceof NetworkError) {
    return formFailure(REGISTRATION_MESSAGES.unreachable)
  }
  if (!(error instanceof ApiError)) {
    return formFailure(REGISTRATION_MESSAGES.unknown)
  }
  if (error.code !== null && error.code in FIELD_ERRORS_BY_CODE) {
    return { fieldErrors: FIELD_ERRORS_BY_CODE[error.code], formMessage: null }
  }
  return mapByStatus(error)
}

function mapByStatus(error: ApiError): RegistrationFailure {
  const message = error.body?.message
  if (error.status === HTTP_BAD_REQUEST && typeof message === 'object') {
    return validationFailure(message)
  }
  if (error.status === HTTP_BAD_REQUEST || error.status === HTTP_CONFLICT) {
    // The backend's sentence names the problem, for example "A credit union named … already exists".
    return formFailure(serverSentence(message) ?? fallbackFor(error.status))
  }
  if (error.status === HTTP_FORBIDDEN) {
    return formFailure(REGISTRATION_MESSAGES.forbidden)
  }
  if (error.status === HTTP_NOT_FOUND) {
    return formFailure(REGISTRATION_MESSAGES.notFound)
  }
  return formFailure(REGISTRATION_MESSAGES.unknown)
}

function validationFailure(fieldMessages: Readonly<Record<string, string>>): RegistrationFailure {
  const fieldErrors: Partial<Record<RegistrationField, string>> = {}
  let hasUnknownField = false
  for (const [path, message] of Object.entries(fieldMessages)) {
    if (KNOWN_FIELDS.has(path)) {
      fieldErrors[path as RegistrationField] = message
    } else {
      hasUnknownField = true
    }
  }
  // A whole section missing (for example "administrator") has no single field to point at.
  return { fieldErrors, formMessage: hasUnknownField ? REGISTRATION_MESSAGES.invalidInput : null }
}

function serverSentence(message: unknown): string | null {
  return typeof message === 'string' && message.trim().length > 0 ? message : null
}

function fallbackFor(status: number): string {
  return status === HTTP_CONFLICT ? REGISTRATION_MESSAGES.conflict : REGISTRATION_MESSAGES.invalidInput
}

function formFailure(formMessage: string): RegistrationFailure {
  return { fieldErrors: {}, formMessage }
}
