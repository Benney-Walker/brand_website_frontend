import type { Device } from './Device'

export interface UseDevicesResult {
  readonly devices: readonly Device[]
  readonly isLoading: boolean
  readonly loadError: string | null
  readonly replaceDevice: (device: Device) => void
  readonly reload: () => void
}
