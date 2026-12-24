import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import type { CreditUnion } from './CreditUnion'
import { changeCreditUnionStatus } from './creditUnionApi'

// Sending the status it already has makes the backend send the command to its server again.
// A deactivation needs its reason, so the stored one goes with it.
export function resendStatusChange(authorizedRequest: AuthorizedRequest, creditUnion: CreditUnion): Promise<CreditUnion> {
  if (creditUnion.status === 'DEACTIVATED') {
    return changeCreditUnionStatus(authorizedRequest, creditUnion.id, {
      status: 'DEACTIVATED',
      reason: creditUnion.deactivationReason ?? undefined,
    })
  }
  return changeCreditUnionStatus(authorizedRequest, creditUnion.id, { status: 'ACTIVE' })
}
