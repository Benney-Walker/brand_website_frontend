import type { Device } from '../../devices/Device'

export interface DevicesTableProps {
  readonly devices: readonly Device[]
  // Its set-up devices show as "Suspended" while it is deactivated.
  readonly isCreditUnionDeactivated: boolean
  readonly onReleased: (device: Device) => void
}
