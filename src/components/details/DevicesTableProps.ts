import type { Device } from '../../devices/Device'

export interface DevicesTableProps {
  readonly devices: readonly Device[]
  readonly onRelease: (device: Device) => void
}
