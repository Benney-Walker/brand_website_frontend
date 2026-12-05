import type { Device } from '../../devices/Device'
import type { UseDevicesResult } from '../../devices/UseDevicesResult'

export interface DevicesTabProps {
  readonly devicesState: UseDevicesResult
  readonly onRelease: (device: Device) => void
}
