import type { CreditUnionBadge } from '../creditUnions/CreditUnionBadge'
import type { Device } from './Device'

export function describeDeviceStatus(device: Device): CreditUnionBadge {
  return device.status === 'ACTIVE' ? { label: 'Active', tone: 'success' } : { label: 'Released', tone: 'neutral' }
}
