import type { CreditUnionStatus } from './CreditUnionStatus'

// Body of PATCH /credit-unions/{id}/status. The reason is required when deactivating.
export interface CreditUnionStatusChange {
  readonly status: CreditUnionStatus
  readonly reason?: string
}
