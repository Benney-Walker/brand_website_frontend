import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import { creditUnionPath } from '../creditUnions/creditUnionApi'
import type { Device } from './Device'
import type { DeviceStatusChange } from './DeviceStatusChange'

const RELEASE: DeviceStatusChange = { status: 'RELEASED' }

export async function fetchDevices(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<Device[]> {
  const devices = await authorizedRequest<unknown>({ method: 'GET', path: `${creditUnionPath(creditUnionId)}/devices` })
  if (!Array.isArray(devices)) {
    throw new Error('The device list response is not an array')
  }
  return devices as Device[]
}

// Takes the device's record ID (Device.id), not the phone's or computer's own ID.
export function releaseDevice(authorizedRequest: AuthorizedRequest, deviceRecordId: string): Promise<Device> {
  return authorizedRequest<Device>({
    method: 'PATCH',
    path: `${API_V1_PATH}/devices/${encodeURIComponent(deviceRecordId)}/status`,
    body: RELEASE,
  })
}
