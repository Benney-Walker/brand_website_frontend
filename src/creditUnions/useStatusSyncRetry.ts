import { useState } from 'react'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import { actionErrorMessage } from './actionErrorMessage'
import type { CreditUnion } from './CreditUnion'
import { activateCreditUnion, deactivateCreditUnion } from './creditUnionApi'
import type { UseStatusSyncRetryResult } from './UseStatusSyncRetryResult'

export const STILL_NOT_UPDATED_MESSAGE = 'Still not updated. Try again later, or check that server.'

// "Retry" repeats the last status call, which the backend treats as safe to repeat. A deactivation
// is repeated without a reason, so the reason already recorded is kept.
export function useStatusSyncRetry(
  creditUnion: CreditUnion | null,
  replaceCreditUnion: (creditUnion: CreditUnion) => void,
): UseStatusSyncRetryResult {
  const { authorizedRequest } = useAuth()
  const [isRetrying, setIsRetrying] = useState(false)
  const [retryError, setRetryError] = useState<string | null>(null)

  const retry = async () => {
    if (creditUnion === null) {
      return
    }
    setIsRetrying(true)
    setRetryError(null)
    try {
      const updated =
        creditUnion.status === 'INACTIVE'
          ? await deactivateCreditUnion(authorizedRequest, creditUnion.id, {})
          : await activateCreditUnion(authorizedRequest, creditUnion.id)
      replaceCreditUnion(updated)
      if (!updated.backendStatusSynced) {
        setRetryError(STILL_NOT_UPDATED_MESSAGE)
      }
    } catch (error) {
      console.warn('Retrying the status update failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setRetryError(actionErrorMessage(error))
      }
    } finally {
      setIsRetrying(false)
    }
  }

  return { isRetrying, retryError, retry: () => void retry() }
}
