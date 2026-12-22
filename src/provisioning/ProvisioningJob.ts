// Mirrors the backend's ProvisioningJob: a registered credit union waiting for its own server
// to be set up. reason holds the last failed attempt's message, null before any try and after success.
export interface ProvisioningJob {
  readonly id: string
  readonly creditUnionId: string
  readonly unionName: string
  readonly clientName: string
  readonly createdAt: string
  readonly isProvisioned: boolean
  readonly reason: string | null
  readonly updatedAt: string
}
