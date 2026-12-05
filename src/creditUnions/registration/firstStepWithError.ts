import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import { REGISTRATION_STEPS, REVIEW_STEP_INDEX } from './registrationSteps'

// After a failed submission the admin is taken to the earliest step that needs fixing.
export function firstStepWithError(errors: RegistrationFieldErrors): number {
  const stepIndex = REGISTRATION_STEPS.findIndex((step) => step.fields.some((field) => errors[field] !== undefined))
  return stepIndex === -1 ? REVIEW_STEP_INDEX : stepIndex
}
