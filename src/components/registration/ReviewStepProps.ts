import type { RegistrationFormValues } from '../../creditUnions/registration/RegistrationFormValues'
import type { ReviewSectionKey } from './ReviewSectionKey'

export interface ReviewStepProps {
  readonly values: RegistrationFormValues
  readonly onEditSection: (section: ReviewSectionKey) => void
}
