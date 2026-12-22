import type { RegistrationField } from '../../creditUnions/registration/RegistrationField'
import type { SelectFieldOption } from './SelectFieldOption'

export interface SelectFieldProps {
  readonly field: RegistrationField
  readonly label: string
  readonly value: string
  readonly options: readonly SelectFieldOption[]
  // Shown while nothing is chosen, so no value is picked for the admin by default.
  readonly placeholder: string
  readonly onChange: (field: RegistrationField, value: string) => void
  readonly error?: string
}
