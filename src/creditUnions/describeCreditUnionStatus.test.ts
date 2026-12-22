import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { describeCreditUnionStatus, STATUS_LABELS } from './describeCreditUnionStatus'

describe('describeCreditUnionStatus', () => {
  it('shows a set-up, active credit union as Active', () => {
    expect(describeCreditUnionStatus(makeCreditUnion())).toEqual({ label: STATUS_LABELS.active, tone: 'success' })
  })

  it('shows Not set up first, though such a credit union is also DEACTIVATED', () => {
    const creditUnion = makeCreditUnion({ isProvisioned: false, status: 'DEACTIVATED' })

    expect(describeCreditUnionStatus(creditUnion)).toEqual({ label: STATUS_LABELS.notSetUp, tone: 'warning' })
  })

  it('shows a set-up credit union that was deactivated as Deactivated', () => {
    const creditUnion = makeCreditUnion({ status: 'DEACTIVATED' })

    expect(describeCreditUnionStatus(creditUnion)).toEqual({ label: STATUS_LABELS.deactivated, tone: 'neutral' })
  })
})
