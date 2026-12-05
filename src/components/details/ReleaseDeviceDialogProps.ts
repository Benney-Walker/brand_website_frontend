import type { Device } from '../../devices/Device'

export interface ReleaseDeviceDialogProps {
  readonly device: Device
  readonly creditUnionName: string
  readonly onClose: () => void
  readonly onReleased: (device: Device) => void
}
