import { useCallback, useEffect, useState } from 'react'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import type { CreditUnion } from './CreditUnion'
import { fetchCreditUnions } from './creditUnionApi'
import { loadErrorMessage } from './loadErrorMessage'
import type { UseCreditUnionsResult } from './UseCreditUnionsResult'

export function useCreditUnions(): UseCreditUnionsResult {
  const { authorizedRequest } = useAuth()
  const [creditUnions, setCreditUnions] = useState<readonly CreditUnion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCancelled = false
    fetchCreditUnions(authorizedRequest)
      .then((loaded) => {
        if (!isCancelled) {
          setCreditUnions(loaded)
        }
      })
      .catch((error: unknown) => {
        console.warn('Loading credit unions failed', error)
        // An expired session signs the user out, and the route guard sends them to sign in.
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
  }, [authorizedRequest, reloadCount])

  const reload = useCallback(() => {
    setIsLoading(true)
    setLoadError(null)
    setReloadCount((count) => count + 1)
  }, [])

  return { creditUnions, isLoading, loadError, reload }
}
