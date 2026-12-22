// Body of PATCH /devices/{id}/status. Releasing is the only change staff can make.
export interface DeviceStatusChange {
  readonly status: 'RELEASED'
}
