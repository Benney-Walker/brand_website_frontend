import type { ProvisioningJob } from './ProvisioningJob'

export interface UseServerSetUpResult {
  readonly setUp: (job: ProvisioningJob) => void
  // The job being set up, so its button can show progress and the others wait.
  readonly settingUpJobId: string | null
  readonly failedJobId: string | null
  readonly errorMessage: string | null
}
