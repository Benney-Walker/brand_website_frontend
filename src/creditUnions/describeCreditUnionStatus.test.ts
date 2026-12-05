import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { describeCreditUnionStatus, STATUS_LABELS } from './describeCreditUnionStatus'

describe('describeCreditUnionStatus', () => {
  it('shows an active credit union with an administrator as Active', () => {
    expect(describeCreditUnionStatus(makeCreditUnion())).toEqual({ label: STATUS_LABELS.active, tone: 'success' })
  })

  it('flags an active credit union still waiting for its administrator', () => {
    const creditUnion = makeCreditUnion({ firstAdministratorProvisioned: false })

    expect(describeCreditUnionStatus(creditUnion)).toEqual({ label: STATUS_LABELS.awaitingAdministrator, tone: 'warning' })
  })

  it('shows Inactive first, even without an administrator', () => {
    const creditUnion = makeCreditUnion({ status: 'INACTIVE', firstAdministratorProvisioned: false })

    expect(describeCreditUnionStatus(creditUnion)).toEqual({ label: STATUS_LABELS.inactive, tone: 'neutral' })
  })
})
