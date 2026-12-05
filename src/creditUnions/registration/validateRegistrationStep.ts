import type { RegistrationField } from './RegistrationField'
import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import type { RegistrationFormValues } from './RegistrationFormValues'
import { validateRegistrationField } from './validateRegistrationField'

export function validateRegistrationFields(
  values: RegistrationFormValues,
  fields: readonly RegistrationField[],
): RegistrationFieldErrors {
  const errors: Partial<Record<RegistrationField, string>> = {}
  for (const field of fields) {
    const error = validateRegistrationField(field, values[field])
    if (error !== undefined) {
      errors[field] = error
    }
  }
  return errors
}

export function hasRegistrationErrors(errors: RegistrationFieldErrors): boolean {
  return Object.keys(errors).length > 0
}
