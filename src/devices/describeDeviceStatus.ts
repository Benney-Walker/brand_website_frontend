import type { CreditUnionBadge } from '../creditUnions/CreditUnionBadge'
import type { Device } from './Device'

export const DEVICE_STATUS_LABELS = {
  active: 'Active',
  suspended: 'Suspended',
  released: 'Released',
} as const

// While its credit union is deactivated, a set-up device shows the "suspended" screen.
export function describeDeviceStatus(device: Device, isCreditUnionDeactivated: boolean): CreditUnionBadge {
  if (device.status === 'RELEASED') {
    return { label: DEVICE_STATUS_LABELS.released, tone: 'neutral' }
  }
  if (isCreditUnionDeactivated) {
    return { label: DEVICE_STATUS_LABELS.suspended, tone: 'warning' }
  }
  return { label: DEVICE_STATUS_LABELS.active, tone: 'success' }
}
