import type { CreditUnionRegistrationRequest } from './CreditUnionRegistrationRequest'
import type { Gender } from './Gender'
import { normalizePhoneNumber } from './normalizePhoneNumber'
import type { RegistrationFormValues } from './RegistrationFormValues'

// Called only after every field passed validation, so the gender is one of the two values.
export function toRegistrationRequest(values: RegistrationFormValues): CreditUnionRegistrationRequest {
  const middleName = values['administrator.middleName'].trim()
  return {
    creditUnion: {
      unionName: values['creditUnion.unionName'].trim(),
      mainBranchName: values['creditUnion.mainBranchName'].trim(),
      backendBaseUrl: values['creditUnion.backendBaseUrl'].trim(),
      passwordResetUrl: values['creditUnion.passwordResetUrl'].trim(),
    },
    administrator: {
      firstName: values['administrator.firstName'].trim(),
      // Left out when empty: the backend treats a missing middle name as "none".
      ...(middleName.length > 0 ? { middleName } : {}),
      lastName: values['administrator.lastName'].trim(),
      dateOfBirth: values['administrator.dateOfBirth'],
      phoneNumber: normalizePhoneNumber(values['administrator.phoneNumber'].trim()),
      email: values['administrator.email'].trim(),
      residentialAddress: values['administrator.residentialAddress'].trim(),
      gender: values['administrator.gender'] as Gender,
    },
    mainBranch: {
      location: values['mainBranch.location'].trim(),
    },
  }
}
