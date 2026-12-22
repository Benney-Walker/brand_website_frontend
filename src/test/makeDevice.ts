import type { Device } from '../devices/Device'

export function makeDevice(overrides: Partial<Device> = {}): Device {
  return {
    id: 'dev-1',
    appId: '0f8fad5b-d9cb-469f-a165-70867728950e',
    deviceId: 'a1b2c3d4e5f60789abcd',
    deviceName: 'Samsung Galaxy A15',
    platform: 'ANDROID',
    status: 'ACTIVE',
    activatedAt: '2026-12-05T10:00:00',
    lastSeenAt: '2026-12-05T12:00:00',
    releasedAt: null,
    ...overrides,
  }
}
