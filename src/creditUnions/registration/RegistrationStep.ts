import type { RegistrationField } from './RegistrationField'

export interface RegistrationStep {
  readonly title: string
  readonly fields: readonly RegistrationField[]
}
