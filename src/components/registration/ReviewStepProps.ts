import type { RegistrationFormValues } from '../../creditUnions/registration/RegistrationFormValues'

export interface ReviewStepProps {
  readonly values: RegistrationFormValues
  readonly onEditStep: (stepIndex: number) => void
}
