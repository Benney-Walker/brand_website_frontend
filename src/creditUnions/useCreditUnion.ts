import { useCallback, useEffect, useState } from 'react'
import { ApiError } from '../api/ApiError'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import type { CreditUnion } from './CreditUnion'
import { fetchCreditUnion } from './creditUnionApi'
import { loadErrorMessage } from './loadErrorMessage'
import type { UseCreditUnionResult } from './UseCreditUnionResult'

const HTTP_NOT_FOUND = 404

export function useCreditUnion(creditUnionId: string): UseCreditUnionResult {
  const { authorizedRequest } = useAuth()
  const [creditUnion, setCreditUnion] = useState<CreditUnion | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    fetchCreditUnion(authorizedRequest, creditUnionId)
      .then((loaded) => {
        if (!isCancelled) {
          setCreditUnion(loaded)
        }
      })
      .catch((error: unknown) => {
        console.warn('Loading the credit union failed', error)
        // A 404 isn't an error to retry: the page shows "not found" instead.
        if (!isCancelled && !(error instanceof SessionExpiredError) && !isNotFound(error)) {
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
  }, [authorizedRequest, creditUnionId, reloadCount])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadCount((count) => count + 1)
  }, [])

  const isMissing = !isLoading && loadError === null && creditUnion === null
  return { creditUnion, isLoading, loadError, isMissing, replaceCreditUnion: setCreditUnion, reload }
}

function isNotFound(error: unknown): boolean {
  return error instanceof ApiError && error.status === HTTP_NOT_FOUND
}
