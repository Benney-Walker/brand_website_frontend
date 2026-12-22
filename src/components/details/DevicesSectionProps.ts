import type { Device } from '../../devices/Device'
import type { UseDevicesResult } from '../../devices/UseDevicesResult'

export interface DevicesSectionProps {
  readonly devicesState: UseDevicesResult
  readonly isCreditUnionDeactivated: boolean
  readonly onReleased: (device: Device) => void
}
