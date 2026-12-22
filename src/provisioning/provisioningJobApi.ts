import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import type { CreditUnionRegistrationRequest } from '../creditUnions/registration/CreditUnionRegistrationRequest'
import type { ProvisioningJob } from './ProvisioningJob'
import type { ServerSetUpResult } from './ServerSetUpResult'

const PROVISIONING_JOBS_PATH = `${API_V1_PATH}/provisioning-jobs`

// Saves the credit union and its administrator; its server is set up later by an attempt.
export function createProvisioningJob(
  authorizedRequest: AuthorizedRequest,
  request: CreditUnionRegistrationRequest,
): Promise<ProvisioningJob> {
  return authorizedRequest<ProvisioningJob>({ method: 'POST', path: PROVISIONING_JOBS_PATH, body: request })
}

export async function fetchProvisioningJobs(authorizedRequest: AuthorizedRequest): Promise<ProvisioningJob[]> {
  const jobs = await authorizedRequest<unknown>({ method: 'GET', path: PROVISIONING_JOBS_PATH })
  if (!Array.isArray(jobs)) {
    throw new Error('The provisioning job list response is not an array')
  }
  return jobs as ProvisioningJob[]
}

// Calls the credit union's own server; it can take about 30 seconds.
export function setUpServer(authorizedRequest: AuthorizedRequest, jobId: string): Promise<ServerSetUpResult> {
  return authorizedRequest<ServerSetUpResult>({
    method: 'POST',
    path: `${PROVISIONING_JOBS_PATH}/${encodeURIComponent(jobId)}/attempts`,
  })
}
