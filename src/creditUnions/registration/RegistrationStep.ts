import type { RegistrationField } from './RegistrationField'

export interface RegistrationStep {
  readonly title: string
  // One line under the title in the list of steps.
  readonly description: string
  readonly fields: readonly RegistrationField[]
}
