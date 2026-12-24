import { ALLOWS_INSECURE_BACKEND_URLS } from '../../config/apiConfig'
import { normalizePhoneNumber } from './normalizePhoneNumber'
import type { RegistrationField } from './RegistrationField'
import type { WebAddressRules } from './WebAddressRules'

// Limits and patterns mirror the backend's DTO rules, so mistakes are caught before a call that
// waits on the credit union's own server.
const NAME_MAX_LENGTH = 150
const URL_MAX_LENGTH = 500
const PERSON_NAME_MAX_LENGTH = 100
const TEXT_MAX_LENGTH = 255
const PHONE_PATTERN = /^0\d{9}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const HTTPS_PREFIX = 'https://'
const HTTP_PREFIX = 'http://'
const GENDERS: ReadonlySet<string> = new Set(['FEMALE', 'MALE'])
const SERVER_ADDRESS_RULES: WebAddressRules = {
  missingMessage: 'Enter the address of the credit union’s server.',
  example: 'https://api.tarkwacu.com',
  label: 'The address',
}
const RESET_ADDRESS_RULES: WebAddressRules = {
  missingMessage: 'Enter the address of its password reset website.',
  example: 'https://reset.tarkwacu.com/password-reset',
  label: 'The address',
}

export function validateRegistrationField(field: RegistrationField, rawValue: string): string | undefined {
  const value = rawValue.trim()
  switch (field) {
    case 'creditUnion.unionName':
      return requiredWithMax(value, NAME_MAX_LENGTH, 'Enter the credit union’s name.', 'Name')
    case 'creditUnion.backendBaseUrl':
      return validateWebAddress(value, SERVER_ADDRESS_RULES)
    case 'creditUnion.passwordResetUrl':
      return validateWebAddress(value, RESET_ADDRESS_RULES)
    case 'creditUnion.mainBranchName':
      return requiredWithMax(value, NAME_MAX_LENGTH, 'Enter the main branch’s name.', 'Branch name')
    case 'mainBranch.location':
      return requiredWithMax(value, TEXT_MAX_LENGTH, 'Enter where the main branch is.', 'Location')
    case 'administrator.firstName':
      return requiredWithMax(value, PERSON_NAME_MAX_LENGTH, 'Enter the first name.', 'First name')
    case 'administrator.middleName':
      return value.length > PERSON_NAME_MAX_LENGTH ? tooLong('Middle name', PERSON_NAME_MAX_LENGTH) : undefined
    case 'administrator.lastName':
      return requiredWithMax(value, PERSON_NAME_MAX_LENGTH, 'Enter the last name.', 'Last name')
    case 'administrator.dateOfBirth':
      return validateDateOfBirth(value)
    case 'administrator.gender':
      return GENDERS.has(value) ? undefined : 'Choose Female or Male.'
    case 'administrator.phoneNumber':
      return validatePhoneNumber(value)
    case 'administrator.email':
      return validateEmail(value)
    case 'administrator.residentialAddress':
      return requiredWithMax(value, TEXT_MAX_LENGTH, 'Enter the residential address.', 'Address')
  }
}

function requiredWithMax(value: string, maxLength: number, missingMessage: string, label: string): string | undefined {
  if (value.length === 0) {
    return missingMessage
  }
  return value.length > maxLength ? tooLong(label, maxLength) : undefined
}

function tooLong(label: string, maxLength: number): string {
  return `${label} must be at most ${maxLength} characters.`
}

// The same rule the backend applies to both addresses: https:// (http:// only when allowed for
// local testing), a host, and no sign-in details, query or fragment. The desktop app adds
// ?staffId= to the reset address itself.
function validateWebAddress(value: string, rules: WebAddressRules): string | undefined {
  if (value.length === 0) {
    return rules.missingMessage
  }
  if (!hasAllowedScheme(value) || !URL.canParse(value)) {
    const schemes = ALLOWS_INSECURE_BACKEND_URLS ? 'https:// or http://' : 'https://'
    return `Enter a full address starting with ${schemes}, for example ${rules.example}.`
  }
  if (hasExtras(new URL(value))) {
    return 'Leave out anything after ? or #, and any user name or password.'
  }
  return value.length > URL_MAX_LENGTH ? tooLong(rules.label, URL_MAX_LENGTH) : undefined
}

function hasExtras(url: URL): boolean {
  return url.search.length > 0 || url.hash.length > 0 || url.username.length > 0 || url.password.length > 0
}

function hasAllowedScheme(value: string): boolean {
  const lowerCaseValue = value.toLowerCase()
  if (lowerCaseValue.startsWith(HTTPS_PREFIX)) {
    return true
  }
  return ALLOWS_INSECURE_BACKEND_URLS && lowerCaseValue.startsWith(HTTP_PREFIX)
}

function validateDateOfBirth(value: string): string | undefined {
  if (value.length === 0) {
    return 'Enter the date of birth.'
  }
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) {
    return 'Enter a real date.'
  }
  return date.getTime() >= Date.now() ? 'The date of birth must be in the past.' : undefined
}

function validatePhoneNumber(value: string): string | undefined {
  if (value.length === 0) {
    return 'Enter the phone number.'
  }
  return PHONE_PATTERN.test(normalizePhoneNumber(value))
    ? undefined
    : 'Enter a 10-digit number starting with 0, for example 0241234567.'
}

function validateEmail(value: string): string | undefined {
  if (value.length === 0) {
    return 'Enter the email address.'
  }
  if (!EMAIL_PATTERN.test(value)) {
    return 'Enter an email address in the format name@example.com.'
  }
  return value.length > TEXT_MAX_LENGTH ? tooLong('Email', TEXT_MAX_LENGTH) : undefined
}
