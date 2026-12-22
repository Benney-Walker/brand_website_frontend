import type { CreditUnion } from './CreditUnion'
import type { CreditUnionBadge } from './CreditUnionBadge'

export const STATUS_LABELS = {
  active: 'Active',
  notSetUp: 'Not set up',
  deactivated: 'Deactivated',
} as const

// "Not set up" comes first: such a credit union is also DEACTIVATED, but what staff need to do
// is set up its server, not activate it.
export function describeCreditUnionStatus(creditUnion: CreditUnion): CreditUnionBadge {
  if (!creditUnion.isProvisioned) {
    return { label: STATUS_LABELS.notSetUp, tone: 'warning' }
  }
  if (creditUnion.status === 'DEACTIVATED') {
    return { label: STATUS_LABELS.deactivated, tone: 'neutral' }
  }
  return { label: STATUS_LABELS.active, tone: 'success' }
}
