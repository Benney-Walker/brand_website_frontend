import type { CreditUnion } from './CreditUnion'
import { describeCreditUnionStatus, STATUS_LABELS } from './describeCreditUnionStatus'

// "6 registered: 3 active, 1 deactivated, 2 not set up", leaving out the kinds there are none of.
export function summarizeCreditUnions(creditUnions: readonly CreditUnion[]): string {
  const total = `${creditUnions.length} registered`
  const parts = [STATUS_LABELS.active, STATUS_LABELS.deactivated, STATUS_LABELS.notSetUp]
    .map((label) => ({ label, count: creditUnions.filter((union) => describeCreditUnionStatus(union).label === label).length }))
    .filter((part) => part.count > 0)
    .map((part) => `${part.count} ${part.label.toLowerCase()}`)
  return parts.length === 0 ? total : `${total}: ${parts.join(', ')}`
}
