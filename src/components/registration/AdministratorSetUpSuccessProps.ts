import type { FirstAdministratorResponse } from '../../creditUnions/registration/FirstAdministratorResponse'

export interface AdministratorSetUpSuccessProps {
  readonly result: FirstAdministratorResponse
  readonly administratorName: string
  readonly onDone: () => void
}
