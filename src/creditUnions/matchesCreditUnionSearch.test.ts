import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { matchesCreditUnionSearch } from './matchesCreditUnionSearch'

describe('matchesCreditUnionSearch', () => {
  const creditUnion = makeCreditUnion()

  it.each(['tarkwa', 'ama', '0241', 'api.tarkwacu', '   '])('matches "%s"', (query) => {
    expect(matchesCreditUnionSearch(creditUnion, query)).toBe(true)
  })

  it('does not match unrelated text', () => {
    expect(matchesCreditUnionSearch(creditUnion, 'prestea')).toBe(false)
  })
})
