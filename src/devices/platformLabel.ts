import type { DevicePlatform } from './DevicePlatform'

const PLATFORM_LABELS: Readonly<Record<DevicePlatform, string>> = {
  ANDROID: 'Android',
  WINDOWS: 'Windows',
}

export function platformLabel(platform: DevicePlatform): string {
  return PLATFORM_LABELS[platform]
}
