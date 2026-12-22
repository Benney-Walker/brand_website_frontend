import type { Device } from '../../devices/Device'

export interface ReleaseDevicePopoverProps {
  readonly device: Device
  readonly onClose: () => void
  readonly onReleased: (device: Device) => void
}
