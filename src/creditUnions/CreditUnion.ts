import type { BackendStatus } from './BackendStatus'
import type { CreditUnionStatus } from './CreditUnionStatus'

// Mirrors the backend's CreditUnionResponse. Times are UTC without a zone, null when they
// haven't happened. clientName and clientContact are the registrant, its first administrator.
export interface CreditUnion {
  readonly id: string
  readonly name: string
  readonly mainBranchName: string
  readonly location: string | null
  readonly clientName: string
  readonly clientContact: string
  readonly backendBaseUrl: string
  readonly status: CreditUnionStatus
  readonly isProvisioned: boolean
  readonly provisionedAt: string | null
  readonly backendStatus: BackendStatus | null
  readonly deactivatedAt: string | null
  readonly deactivationReason: string | null
  readonly createdAt: string
  readonly updatedAt: string
}
