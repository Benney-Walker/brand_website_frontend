const MAX_FULL_LENGTH = 16
const KEPT_START = 8
const KEPT_END = 4

// Device IDs can be long hashes; the start and end are enough to tell devices apart on screen.
export function shortenDeviceId(deviceId: string): string {
  if (deviceId.length <= MAX_FULL_LENGTH) {
    return deviceId
  }
  return `${deviceId.slice(0, KEPT_START)}…${deviceId.slice(-KEPT_END)}`
}
