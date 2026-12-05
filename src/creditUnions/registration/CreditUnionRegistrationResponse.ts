import type { CreditUnion } from '../CreditUnion'

// Mirrors the backend's CreditUnionRegistrationResponse. The setup code exists only in this
// response (the server keeps a hash), so it must be shown to the admin straight away.
export interface CreditUnionRegistrationResponse {
  readonly creditUnion: CreditUnion
  readonly setupCode: string
  readonly staffId: string
  readonly mainBranchId: string
}
