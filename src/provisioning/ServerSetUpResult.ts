import type { CreditUnion } from '../creditUnions/CreditUnion'

// Answer of POST /provisioning-jobs/{id}/attempts when the server was set up.
export interface ServerSetUpResult {
  readonly creditUnion: CreditUnion
  // Only ever in this answer; the database keeps a hash.
  readonly setupCode: string
  // Null when the administrator already existed: their staff ID is only in the SMS they got.
  readonly staffId: string | null
  readonly administratorAlreadyExisted: boolean
  readonly setupCodeSmsSent: boolean
}
