import type { CreditUnion } from '../CreditUnion'

// Mirrors the backend's CreditUnionRegistrationResponse. The setup code exists only in this
// response (the server keeps a hash), so it must be shown to the admin straight away.
export interface CreditUnionRegistrationResponse {
  readonly creditUnion: CreditUnion
  readonly setupCode: string
  // Null when the administrator already existed: their staff ID is only in the SMS they got.
  readonly staffId: string | null
  readonly mainBranchId: string | null
  // True when an earlier attempt had already set up the administrator (its reply was lost).
  // The credit union is still registered and the setup code is valid.
  readonly administratorAlreadyExisted: boolean
}
