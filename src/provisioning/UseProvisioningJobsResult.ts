import type { ProvisioningJob } from './ProvisioningJob'

export interface UseProvisioningJobsResult {
  // Only the jobs still waiting for their server, newest first.
  readonly waitingJobs: readonly ProvisioningJob[]
  readonly isLoading: boolean
  readonly loadError: string | null
  readonly reload: () => void
}
