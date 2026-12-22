import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import { ROUTE_PATHS } from '../routes/routePaths'
import type { SetupCodeSheetState } from '../setupCodes/SetupCodeSheetState'
import type { ProvisioningJob } from './ProvisioningJob'
import { setUpServer } from './provisioningJobApi'
import type { ServerSetUpResult } from './ServerSetUpResult'
import { serverSetUpErrorMessage } from './serverSetUpErrorMessage'
import type { UseServerSetUpResult } from './UseServerSetUpResult'

// Sets up a credit union's server and, when it works, opens the handover sheet with its code.
// onFailed lets the caller reload, because the backend saves the failure on the job.
export function useServerSetUp(onFailed?: () => void): UseServerSetUpResult {
  const { authorizedRequest } = useAuth()
  const navigate = useNavigate()
  const [settingUpJobId, setSettingUpJobId] = useState<string | null>(null)
  const [failedJobId, setFailedJobId] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const runSetUp = async (job: ProvisioningJob) => {
    setSettingUpJobId(job.id)
    setFailedJobId(null)
    setErrorMessage(null)
    try {
      const result = await setUpServer(authorizedRequest, job.id)
      navigate(ROUTE_PATHS.setupCodeSheet, { state: toSheetState(result) })
    } catch (error) {
      console.warn('Setting up the credit union’s server failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setFailedJobId(job.id)
        setErrorMessage(serverSetUpErrorMessage(error))
        onFailed?.()
      }
      setSettingUpJobId(null)
    }
  }

  return {
    setUp: (job) => void runSetUp(job),
    settingUpJobId,
    failedJobId,
    errorMessage,
  }
}

function toSheetState(result: ServerSetUpResult): SetupCodeSheetState {
  return {
    reason: 'serverSetUp',
    creditUnionId: result.creditUnion.id,
    creditUnionName: result.creditUnion.name,
    setupCode: result.setupCode,
    setupCodeSmsSent: result.setupCodeSmsSent,
    administratorName: result.creditUnion.clientName,
    administratorPhone: result.creditUnion.clientContact,
    staffId: result.staffId,
  }
}
