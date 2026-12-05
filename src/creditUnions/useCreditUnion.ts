import { useCallback, useEffect, useState } from 'react'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import type { CreditUnion } from './CreditUnion'
import { fetchCreditUnions } from './creditUnionApi'
import { loadErrorMessage } from './loadErrorMessage'
import type { UseCreditUnionResult } from './UseCreditUnionResult'

// The backend has no single-credit-union endpoint yet, so the list is loaded and searched.
export function useCreditUnion(creditUnionId: string): UseCreditUnionResult {
  const { authorizedRequest } = useAuth()
  const [creditUnion, setCreditUnion] = useState<CreditUnion | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    fetchCreditUnions(authorizedRequest)
      .then((creditUnions) => {
        if (!isCancelled) {
          setCreditUnion(creditUnions.find((candidate) => candidate.id === creditUnionId) ?? null)
        }
      })
      .catch((error: unknown) => {
        console.warn('Loading the credit union failed', error)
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
  }, [authorizedRequest, creditUnionId, reloadCount])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadCount((count) => count + 1)
  }, [])

  const isMissing = !isLoading && loadError === null && creditUnion === null
  return { creditUnion, isLoading, loadError, isMissing, replaceCreditUnion: setCreditUnion, reload }
}
