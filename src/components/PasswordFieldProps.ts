import type { Ref } from 'react'

export interface PasswordFieldProps {
  readonly id: string
  readonly value: string
  readonly onChange: (value: string) => void
  readonly error?: string
  readonly disabled: boolean
  readonly inputRef: Ref<HTMLInputElement>
}
