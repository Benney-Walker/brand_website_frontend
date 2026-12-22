import type { DevicePlatform } from './DevicePlatform'
import type { DeviceStatus } from './DeviceStatus'

// Mirrors the backend's DeviceResponse. `id` is the record ID used to release the device;
// `deviceId` is the phone's or computer's own ID. Times are UTC, null when they haven't happened.
export interface Device {
  readonly id: string
  readonly deviceId: string
  readonly appId: string
  readonly deviceName: string
  readonly platform: DevicePlatform
  readonly status: DeviceStatus
  readonly activatedAt: string | null
  readonly lastSeenAt: string | null
  readonly releasedAt: string | null
}
