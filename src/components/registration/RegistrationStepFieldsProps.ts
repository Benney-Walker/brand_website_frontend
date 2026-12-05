import type { RegistrationField } from '../../creditUnions/registration/RegistrationField'
import type { RegistrationFieldErrors } from '../../creditUnions/registration/RegistrationFieldErrors'
import type { RegistrationFormValues } from '../../creditUnions/registration/RegistrationFormValues'

export interface RegistrationStepFieldsProps {
  readonly values: RegistrationFormValues
  readonly errors: RegistrationFieldErrors
  readonly onChange: (field: RegistrationField, value: string) => void
}
