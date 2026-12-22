import type { Device } from './Device'
import { platformLabel } from './platformLabel'

export function matchesDeviceSearch(device: Device, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length === 0) {
    return true
  }
  return [device.deviceName, device.deviceId, device.appId, platformLabel(device.platform)].some((value) =>
    value.toLowerCase().includes(normalizedQuery),
  )
}
