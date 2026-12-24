import { useCallback, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { signOutErrorMessage } from './signOutErrorMessage'
import type { UseSignOutResult } from './UseSignOutResult'

// On success the session ends and the routes send the user to the login page.
export function useSignOut(): UseSignOutResult {
  const { signOut: endSignIn } = useAuth()
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const signOut = useCallback(() => {
    setIsSigningOut(true)
    setErrorMessage(null)
    endSignIn().catch((error: unknown) => {
      console.warn('Signing out failed, so the session was kept', error)
      setErrorMessage(signOutErrorMessage(error))
      setIsSigningOut(false)
    })
  }, [endSignIn])

  return { signOut, isSigningOut, errorMessage }
}
