import type { CreditUnionRegistrationRequest } from './CreditUnionRegistrationRequest'
import { normalizePhoneNumber } from './normalizePhoneNumber'
import type { RegistrationFormValues } from './RegistrationFormValues'

export function toRegistrationRequest(values: RegistrationFormValues): CreditUnionRegistrationRequest {
  const middleName = values['administrator.middleName'].trim()
  return {
    creditUnion: {
      name: values['creditUnion.name'].trim(),
      backendBaseUrl: values['creditUnion.backendBaseUrl'].trim(),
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
    },
    mainBranch: {
      name: values['mainBranch.name'].trim(),
      location: values['mainBranch.location'].trim(),
    },
  }
}
