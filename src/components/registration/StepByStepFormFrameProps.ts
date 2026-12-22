import type { ReactNode } from 'react'
import type { RegistrationStep } from '../../creditUnions/registration/RegistrationStep'
import type { UseStepByStepFormResult } from '../../creditUnions/registration/UseStepByStepFormResult'

export interface StepByStepFormFrameProps {
  readonly title: string
  readonly steps: readonly RegistrationStep[]
  readonly form: UseStepByStepFormResult<unknown>
  // Where "Back to …" and Cancel lead.
  readonly exitPath: string
  readonly exitLabel: string
  readonly submitLabel: string
  // Under the buttons on the review step.
  readonly reviewNote: string
  // The current step's fields.
  readonly children: ReactNode
}
