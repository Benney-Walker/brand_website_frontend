import { useCallback, useEffect, useState } from 'react'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import { loadErrorMessage } from '../creditUnions/loadErrorMessage'
import { isWaitingForSetUp } from './isWaitingForSetUp'
import type { ProvisioningJob } from './ProvisioningJob'
import { fetchProvisioningJobs } from './provisioningJobApi'
import type { UseProvisioningJobsResult } from './UseProvisioningJobsResult'

// reloadKey lets a caller reload when something outside changes, for example the route.
export function useProvisioningJobs(reloadKey = ''): UseProvisioningJobsResult {
  const { authorizedRequest } = useAuth()
  const [jobs, setJobs] = useState<readonly ProvisioningJob[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    fetchProvisioningJobs(authorizedRequest)
      .then((loaded) => {
        if (!isCancelled) {
          setJobs(loaded)
          setLoadError(null)
        }
      })
      .catch((error: unknown) => {
        console.warn('Loading server setups failed', error)
        if (!isCancelled && !(error instanceof SessionExpiredError)) {
          setLoadError(loadErrorMessage(error))
        }
      })
      .finally(() => {
        if (!isCancelled) {
          setIsLoading(false)
        }
      })
    return () => {
      isCancelled = true
    }
  }, [authorizedRequest, reloadCount, reloadKey])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadCount((count) => count + 1)
  }, [])

  return { waitingJobs: jobs.filter(isWaitingForSetUp), isLoading, loadError, reload }
}
