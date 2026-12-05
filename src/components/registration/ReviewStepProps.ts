import type { RegistrationFormValues } from '../../creditUnions/registration/RegistrationFormValues'
import type { ReviewSectionKey } from './ReviewSectionKey'

export interface ReviewStepProps {
  readonly values: RegistrationFormValues
  // False when setting up an administrator for a credit union that already exists.
  readonly includesCreditUnion: boolean
  readonly onEditSection: (section: ReviewSectionKey) => void
}
