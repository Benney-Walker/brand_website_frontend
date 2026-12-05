import type { RegistrationField } from './RegistrationField'

export function fieldInputId(field: RegistrationField): string {
  return `registration-${field.replace('.', '-')}`
}
