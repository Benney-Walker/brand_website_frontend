import type { RegistrationFieldErrors } from './RegistrationFieldErrors'

export interface RegistrationFailure {
  readonly fieldErrors: RegistrationFieldErrors
  // Shown above the review summary when the problem isn't tied to one field.
  readonly formMessage: string | null
}
