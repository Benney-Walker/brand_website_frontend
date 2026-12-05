import type { CreditUnionRegistrationResponse } from '../../creditUnions/registration/CreditUnionRegistrationResponse'

export interface RegistrationSuccessProps {
  readonly result: CreditUnionRegistrationResponse
  readonly administratorName: string
  readonly onDone: () => void
}
