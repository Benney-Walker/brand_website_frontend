import type { ProvisioningJob } from '../provisioning/ProvisioningJob'

export function makeProvisioningJob(overrides: Partial<ProvisioningJob> = {}): ProvisioningJob {
  return {
    id: 'job-bogoso',
    creditUnionId: 'cu-bogoso',
    unionName: 'BOGOSO TRADERS CREDIT UNION',
    clientName: 'EFUA BOATENG',
    createdAt: '2026-12-17T11:05:00',
    isProvisioned: false,
    reason: null,
    updatedAt: '2026-12-17T11:05:00',
    ...overrides,
  }
}
