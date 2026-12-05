import type { FirstAdministratorRequest } from './FirstAdministratorRequest'
import type { RegistrationFormValues } from './RegistrationFormValues'
import { toRegistrationRequest } from './toRegistrationRequest'

export function toFirstAdministratorRequest(values: RegistrationFormValues): FirstAdministratorRequest {
  const { administrator, mainBranch } = toRegistrationRequest(values)
  return { administrator, mainBranch }
}
