import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { summarizeCreditUnions } from './summarizeCreditUnions'

describe('summarizeCreditUnions', () => {
  it('counts each kind and leaves out those there are none of', () => {
    const creditUnions = [
      makeCreditUnion(),
      makeCreditUnion({ id: 'b' }),
      makeCreditUnion({ id: 'c', isProvisioned: false, status: 'DEACTIVATED' }),
    ]

    expect(summarizeCreditUnions(creditUnions)).toBe('3 registered: 2 active, 1 not set up')
  })

  it('says nothing more when there are none', () => {
    expect(summarizeCreditUnions([])).toBe('0 registered')
  })
})
