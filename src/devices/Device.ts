import type { DevicePlatform } from './DevicePlatform'
import type { DeviceStatus } from './DeviceStatus'

// Mirrors the backend's DeviceResponse. `id` is the record ID used to release the device;
// `deviceId` is the phone's or computer's own ID.
export interface Device {
  readonly id: string
  readonly creditUnionId: string
  readonly appId: string
  readonly deviceId: string
  readonly platform: DevicePlatform
  readonly status: DeviceStatus
  readonly activatedAt: string
  readonly lastSeenAt: string | null
  readonly releasedAt: string | null
  readonly releasedBy: string | null
}
