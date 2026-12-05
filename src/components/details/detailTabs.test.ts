import { describe, expect, it } from 'vitest'
import { parseDetailTab } from './detailTabs'

describe('parseDetailTab', () => {
  it.each([
    ['devices', 'devices'],
    ['setup-code', 'setup-code'],
    [null, 'overview'],
    ['nonsense', 'overview'],
  ])('reads %s as %s', (value, expected) => {
    expect(parseDetailTab(value)).toBe(expected)
  })
})
