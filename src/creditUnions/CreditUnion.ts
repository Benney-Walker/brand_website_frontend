import type { CreditUnionStatus } from './CreditUnionStatus'

// Mirrors the backend's CreditUnionResponse. Timestamps are ISO-8601 strings.
// Older credit unions may have no administrator yet and no contact details.
export interface CreditUnion {
  readonly id: string
  readonly name: string
  readonly backendBaseUrl: string
  readonly status: CreditUnionStatus
  readonly createdAt: string
  readonly updatedAt: string
  readonly firstAdministratorProvisioned: boolean
  readonly firstAdministratorProvisionedAt: string | null
  readonly firstAdministratorStaffId: string | null
  readonly mainBranchId: string | null
  readonly contactName: string | null
  readonly contactPhone: string | null
  readonly contactEmail: string | null
  // Set while INACTIVE: when, by which admin (email) and why it was deactivated.
  readonly deactivatedAt: string | null
  readonly deactivatedBy: string | null
  readonly deactivationReason: string | null
  // False when the credit union's own backend hasn't confirmed the current status;
  // the error is an English sentence from the server. Repeating the call retries.
  readonly backendStatusSynced: boolean
  readonly backendStatusSyncError: string | null
}
