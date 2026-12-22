import type { ProvisioningJob } from './ProvisioningJob'

export function isWaitingForSetUp(job: ProvisioningJob): boolean {
  return !job.isProvisioned
}
