import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import type { RegistrationStep } from './RegistrationStep'

// After a failed submission the admin is taken to the earliest step that needs fixing;
// with no field to point at, they stay on the last (review) step.
export function firstStepWithError(steps: readonly RegistrationStep[], errors: RegistrationFieldErrors): number {
  const stepIndex = steps.findIndex((step) => step.fields.some((field) => errors[field] !== undefined))
  return stepIndex === -1 ? steps.length - 1 : stepIndex
}
