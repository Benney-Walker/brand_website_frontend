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
  concurrentRegistration: 'Someone registered this credit union a moment ago. Check the credit unions list.',
  keyRejected: 'The credit union’s server refused the provisioning key. This is a configuration problem: contact the developer.',
  provisioningDisabled:
    'The credit union’s server isn’t accepting new administrators. Check the server address, or ask for provisioning to be switched on there.',
  backendUnavailable: 'Couldn’t reach the credit union’s server, so nothing was saved. Try again later.',
  notConfigured: 'Registration isn’t set up on the Bynex Labs server yet. Contact the developer.',
  forbidden: 'Your account doesn’t have staff access.',
  notFound: 'This credit union no longer exists. Go back to the list to see the latest.',
  alreadyHasAdministrator: 'This credit union already has an administrator. Reload the page to see it.',
  creditUnionInactive: 'This credit union is deactivated. Activate it before setting up an administrator.',
  unreachable: 'Can’t reach the Bynex Labs server. Check your connection and try again.',
  invalidInput: 'Some details weren’t accepted. Check the highlighted fields.',
  unknown: 'Registration didn’t go through, and nothing was saved. Try again.',
} as const

const KNOWN_FIELDS = new Set<string>(Object.keys(EMPTY_REGISTRATION_VALUES))

const FIELD_ERRORS_BY_CODE: Readonly<Record<string, RegistrationFieldErrors>> = {
  CREDIT_UNION_NAME_TAKEN: { 'creditUnion.name': REGISTRATION_MESSAGES.nameTaken },
  BACKEND_URL_TAKEN: { 'creditUnion.backendBaseUrl': REGISTRATION_MESSAGES.urlTaken },
  INVALID_BACKEND_URL: { 'creditUnion.backendBaseUrl': REGISTRATION_MESSAGES.urlInvalid },
}

const FORM_MESSAGES_BY_CODE: Readonly<Record<string, string>> = {
  CREDIT_UNION_BACKEND_REJECTED_KEY: REGISTRATION_MESSAGES.keyRejected,
  CREDIT_UNION_PROVISIONING_DISABLED: REGISTRATION_MESSAGES.provisioningDisabled,
  CREDIT_UNION_BACKEND_UNAVAILABLE: REGISTRATION_MESSAGES.backendUnavailable,
  PROVISIONING_NOT_CONFIGURED: REGISTRATION_MESSAGES.notConfigured,
  FIRST_ADMIN_ALREADY_PROVISIONED: REGISTRATION_MESSAGES.alreadyHasAdministrator,
  CREDIT_UNION_INACTIVE: REGISTRATION_MESSAGES.creditUnionInactive,
}

// Codes whose message comes from the credit union's own server and explains what to change.
const RELAYED_MESSAGE_CODES = new Set(['FIRST_ADMIN_REJECTED', 'FIRST_ADMIN_CONFLICT'])

export function mapRegistrationError(error: unknown): RegistrationFailure {
  if (error instanceof NetworkError) {
    return formFailure(REGISTRATION_MESSAGES.unreachable)
  }
  if (!(error instanceof ApiError)) {
    return formFailure(REGISTRATION_MESSAGES.unknown)
  }
  return mapApiError(error)
}

function mapApiError(error: ApiError): RegistrationFailure {
  const code = error.code
  if (code !== null && code in FIELD_ERRORS_BY_CODE) {
    return { fieldErrors: FIELD_ERRORS_BY_CODE[code], formMessage: null }
  }
  if (code !== null && code in FORM_MESSAGES_BY_CODE) {
    return formFailure(FORM_MESSAGES_BY_CODE[code])
  }
  if (code !== null && RELAYED_MESSAGE_CODES.has(code)) {
    return formFailure(relayedMessage(error))
  }
  return mapByStatus(error)
}

function mapByStatus(error: ApiError): RegistrationFailure {
  if (error.status === HTTP_BAD_REQUEST && typeof error.body?.message === 'object') {
    return validationFailure(error.body.message)
  }
  if (error.status === HTTP_CONFLICT) {
    return formFailure(REGISTRATION_MESSAGES.concurrentRegistration)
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

function relayedMessage(error: ApiError): string {
  const message = error.body?.message
  return typeof message === 'string' && message.trim().length > 0 ? message : REGISTRATION_MESSAGES.unknown
}

function formFailure(formMessage: string): RegistrationFailure {
  return { fieldErrors: {}, formMessage }
}
