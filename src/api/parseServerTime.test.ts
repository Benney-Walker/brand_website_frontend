import { describe, expect, it } from 'vitest'
import { parseServerTime } from './parseServerTime'

describe('parseServerTime', () => {
  it('reads a time without a zone as UTC', () => {
    expect(parseServerTime('2026-12-21T10:00:00').toISOString()).toBe('2026-12-21T10:00:00.000Z')
  })

  it('keeps a time that already has a zone', () => {
    expect(parseServerTime('2026-12-21T10:00:00+01:00').toISOString()).toBe('2026-12-21T09:00:00.000Z')
  })

  it('reads a date on its own as a local date', () => {
    const date = parseServerTime('1985-06-14')
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([1985, 5, 14])
  })
})
