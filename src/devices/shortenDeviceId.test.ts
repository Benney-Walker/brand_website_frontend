import { describe, expect, it } from 'vitest'
import { shortenDeviceId } from './shortenDeviceId'

describe('shortenDeviceId', () => {
  it('keeps short IDs whole', () => {
    expect(shortenDeviceId('DESKTOP-7Q2K')).toBe('DESKTOP-7Q2K')
  })

  it('keeps the start and end of long IDs', () => {
    expect(shortenDeviceId('a1b2c3d4e5f60789abcd')).toBe('a1b2c3d4…abcd')
  })
})
