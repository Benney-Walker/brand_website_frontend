import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { matchesCreditUnionSearch } from './matchesCreditUnionSearch'

describe('matchesCreditUnionSearch', () => {
  const creditUnion = makeCreditUnion()

  it.each(['tarkwa', 'AMA', '0241', 'example.com', 'api.tarkwacu', '   '])('matches "%s"', (query) => {
    expect(matchesCreditUnionSearch(creditUnion, query)).toBe(true)
  })

  it('does not match unrelated text', () => {
    expect(matchesCreditUnionSearch(creditUnion, 'prestea')).toBe(false)
  })

  it('ignores missing contact details', () => {
    const withoutContact = makeCreditUnion({ contactName: null, contactPhone: null, contactEmail: null })

    expect(matchesCreditUnionSearch(withoutContact, 'tarkwa')).toBe(true)
  })
})
