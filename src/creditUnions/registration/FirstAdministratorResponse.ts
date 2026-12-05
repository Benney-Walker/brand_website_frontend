import type { CreditUnion } from '../CreditUnion'

// Mirrors the backend's FirstAdministratorProvisionedResponse. staffId is null when the
// administrator already existed (their staff ID is only in the SMS).
export interface FirstAdministratorResponse {
  readonly creditUnion: CreditUnion
  readonly staffId: string | null
  readonly mainBranchId: string | null
  readonly administratorAlreadyExisted: boolean
}
