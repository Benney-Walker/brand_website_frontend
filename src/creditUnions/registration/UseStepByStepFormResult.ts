import type { FormEvent, RefObject } from 'react'
import type { RegistrationField } from './RegistrationField'
import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import type { RegistrationFormValues } from './RegistrationFormValues'

export interface UseStepByStepFormResult<TResult> {
  readonly stepIndex: number
  readonly isReviewStep: boolean
  readonly values: RegistrationFormValues
  readonly errors: RegistrationFieldErrors
  readonly formMessage: string | null
  readonly isSubmitting: boolean
  readonly result: TResult | null
  readonly stepHeadingRef: RefObject<HTMLHeadingElement | null>
  readonly updateField: (field: RegistrationField, value: string) => void
  readonly goToStep: (stepIndex: number) => void
  readonly handleSubmit: (event: FormEvent<HTMLFormElement>) => void
}
