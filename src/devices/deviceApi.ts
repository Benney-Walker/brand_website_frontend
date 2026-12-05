import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import type { Device } from './Device'

export async function fetchDevices(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<Device[]> {
  const devices = await authorizedRequest<unknown>({
    method: 'GET',
    path: `${API_V1_PATH}/admin/credit-unions/${encodeURIComponent(creditUnionId)}/devices`,
  })
  if (!Array.isArray(devices)) {
    throw new Error('The device list response is not an array')
  }
  return devices as Device[]
}

// Takes the device's record ID (Device.id), not the phone's or computer's own ID.
export function releaseDevice(authorizedRequest: AuthorizedRequest, deviceRecordId: string): Promise<Device> {
  return authorizedRequest<Device>({
    method: 'POST',
    path: `${API_V1_PATH}/admin/devices/${encodeURIComponent(deviceRecordId)}/release`,
  })
}
