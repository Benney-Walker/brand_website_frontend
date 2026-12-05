import type { HTMLInputTypeAttribute } from 'react'
import type { RegistrationField } from '../../creditUnions/registration/RegistrationField'

export interface TextFieldProps {
  readonly field: RegistrationField
  readonly label: string
  readonly value: string
  readonly onChange: (field: RegistrationField, value: string) => void
  readonly error?: string
  readonly hint?: string
  readonly type?: HTMLInputTypeAttribute
  readonly autoComplete?: string
  readonly inputMode?: 'text' | 'tel' | 'email' | 'url'
  readonly isOptional?: boolean
  readonly max?: string
}
