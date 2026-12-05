import type { CreditUnion } from './CreditUnion'
import type { CreditUnionBadge } from './CreditUnionBadge'

export const STATUS_LABELS = {
  active: 'Active',
  awaitingAdministrator: 'Admin not set up',
  inactive: 'Inactive',
} as const

// Inactive wins because staff can't use the credit union at all; a missing administrator is
// only shown for active ones, since that is the next thing Bynex staff need to fix.
export function describeCreditUnionStatus(creditUnion: CreditUnion): CreditUnionBadge {
  if (creditUnion.status === 'INACTIVE') {
    return { label: STATUS_LABELS.inactive, tone: 'neutral' }
  }
  if (!creditUnion.firstAdministratorProvisioned) {
    return { label: STATUS_LABELS.awaitingAdministrator, tone: 'warning' }
  }
  return { label: STATUS_LABELS.active, tone: 'success' }
}
