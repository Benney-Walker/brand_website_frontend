import type { RegistrationFormValues } from './RegistrationFormValues'
import type { RegistrationStep } from './RegistrationStep'

export const CREDIT_UNION_STEP_INDEX = 0
export const ADMINISTRATOR_STEP_INDEX = 1
export const MAIN_BRANCH_STEP_INDEX = 2
export const REVIEW_STEP_INDEX = 3

export const REGISTRATION_STEPS: readonly RegistrationStep[] = [
  { title: 'Credit union', fields: ['creditUnion.name', 'creditUnion.backendBaseUrl'] },
  {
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
  },
  { title: 'Main branch', fields: ['mainBranch.name', 'mainBranch.location'] },
  { title: 'Review', fields: [] },
]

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
