import type { RegistrationFormValues } from './RegistrationFormValues'

export function administratorFullName(values: RegistrationFormValues): string {
  return [values['administrator.firstName'], values['administrator.middleName'], values['administrator.lastName']]
    .map((part) => part.trim())
    .filter((part) => part.length > 0)
    .join(' ')
}
