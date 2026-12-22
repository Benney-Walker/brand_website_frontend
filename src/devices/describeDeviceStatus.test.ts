import { describe, expect, it } from 'vitest'
import { makeDevice } from '../test/makeDevice'
import { DEVICE_STATUS_LABELS, describeDeviceStatus } from './describeDeviceStatus'

describe('describeDeviceStatus', () => {
  it('shows a set-up device as Active', () => {
    expect(describeDeviceStatus(makeDevice(), false).label).toBe(DEVICE_STATUS_LABELS.active)
  })

  it('shows a set-up device as Suspended while its credit union is deactivated', () => {
    expect(describeDeviceStatus(makeDevice(), true).label).toBe(DEVICE_STATUS_LABELS.suspended)
  })

  it('shows a released device as Released either way', () => {
    expect(describeDeviceStatus(makeDevice({ status: 'RELEASED' }), true).label).toBe(DEVICE_STATUS_LABELS.released)
  })
})
