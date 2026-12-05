import type { RegistrationStep } from '../../creditUnions/registration/RegistrationStep'

export interface RegistrationStepperProps {
  readonly steps: readonly RegistrationStep[]
  readonly currentStepIndex: number
}
