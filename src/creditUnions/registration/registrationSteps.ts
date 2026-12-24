import type { RegistrationFormValues } from './RegistrationFormValues'
import type { RegistrationStep } from './RegistrationStep'

const CREDIT_UNION_STEP: RegistrationStep = {
  title: 'Credit union',
  description: 'Name, web addresses and main branch',
  fields: [
    'creditUnion.unionName',
    'creditUnion.backendBaseUrl',
    'creditUnion.passwordResetUrl',
    'creditUnion.mainBranchName',
    'mainBranch.location',
  ],
}
const ADMINISTRATOR_STEP: RegistrationStep = {
  title: 'Administrator',
  description: 'The person registering it',
  fields: [
    'administrator.firstName',
    'administrator.middleName',
    'administrator.lastName',
    'administrator.dateOfBirth',
    'administrator.gender',
    'administrator.phoneNumber',
    'administrator.email',
    'administrator.residentialAddress',
  ],
}
const REVIEW_STEP: RegistrationStep = { title: 'Review', description: 'Check everything, then register', fields: [] }

export const CREDIT_UNION_STEP_INDEX = 0
export const ADMINISTRATOR_STEP_INDEX = 1
export const REVIEW_STEP_INDEX = 2

export const REGISTRATION_STEPS: readonly RegistrationStep[] = [CREDIT_UNION_STEP, ADMINISTRATOR_STEP, REVIEW_STEP]

export const EMPTY_REGISTRATION_VALUES: RegistrationFormValues = {
  'creditUnion.unionName': '',
  'creditUnion.backendBaseUrl': '',
  'creditUnion.passwordResetUrl': '',
  'creditUnion.mainBranchName': '',
  'mainBranch.location': '',
  'administrator.firstName': '',
  'administrator.middleName': '',
  'administrator.lastName': '',
  'administrator.dateOfBirth': '',
  'administrator.gender': '',
  'administrator.phoneNumber': '',
  'administrator.email': '',
  'administrator.residentialAddress': '',
}
