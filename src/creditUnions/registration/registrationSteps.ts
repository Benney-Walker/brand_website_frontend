import type { RegistrationFormValues } from './RegistrationFormValues'
import type { RegistrationStep } from './RegistrationStep'

const CREDIT_UNION_STEP: RegistrationStep = { title: 'Credit union', fields: ['creditUnion.name', 'creditUnion.backendBaseUrl'] }
const ADMINISTRATOR_STEP: RegistrationStep = {
  title: 'Administrator',
  fields: [
    'administrator.firstName',
    'administrator.middleName',
    'administrator.lastName',
    'administrator.dateOfBirth',
    'administrator.phoneNumber',
    'administrator.email',
    'administrator.residentialAddress',
  ],
}
const MAIN_BRANCH_STEP: RegistrationStep = { title: 'Main branch', fields: ['mainBranch.name', 'mainBranch.location'] }
const REVIEW_STEP: RegistrationStep = { title: 'Review', fields: [] }

export const CREDIT_UNION_STEP_INDEX = 0
export const ADMINISTRATOR_STEP_INDEX = 1
export const MAIN_BRANCH_STEP_INDEX = 2
export const REVIEW_STEP_INDEX = 3

export const REGISTRATION_STEPS: readonly RegistrationStep[] = [
  CREDIT_UNION_STEP,
  ADMINISTRATOR_STEP,
  MAIN_BRANCH_STEP,
  REVIEW_STEP,
]

// For a credit union registered before registration included the administrator.
export const SETUP_ADMINISTRATOR_STEP_INDEX = 0
export const SETUP_MAIN_BRANCH_STEP_INDEX = 1
export const SETUP_REVIEW_STEP_INDEX = 2

export const ADMINISTRATOR_SETUP_STEPS: readonly RegistrationStep[] = [ADMINISTRATOR_STEP, MAIN_BRANCH_STEP, REVIEW_STEP]

export const EMPTY_REGISTRATION_VALUES: RegistrationFormValues = {
  'creditUnion.name': '',
  'creditUnion.backendBaseUrl': '',
  'administrator.firstName': '',
  'administrator.middleName': '',
  'administrator.lastName': '',
  'administrator.dateOfBirth': '',
  'administrator.phoneNumber': '',
  'administrator.email': '',
  'administrator.residentialAddress': '',
  'mainBranch.name': '',
  'mainBranch.location': '',
}
