import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { JsonRequest } from '../api/JsonRequest'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContextValue'
import type { AuthProviderProps } from './AuthProviderProps'
import type { AuthSession } from './AuthSession'
import { requestLogin, requestLogout, requestTokenRefresh } from './authApi'
import type { LoginRequest } from './LoginRequest'
import { restoreSession } from './restoreSession'
import type { SessionAccess } from './SessionAccess'
import { sendAuthorizedRequest } from './sendAuthorizedRequest'
import { shareInFlight } from './shareInFlight'
import { createStaffSession } from './staffSession'

// The access token lives only in this component's memory; the refresh token is an HttpOnly
// cookie the browser keeps for the backend (company backend Part F, 24 Dec).
export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isRestoring, setIsRestoring] = useState(true)
  // Requests that are already in flight must see a renewed token, not the one from their render.
  const sessionRef = useRef<AuthSession | null>(null)

  const replaceSession = useCallback((nextSession: AuthSession | null) => {
    sessionRef.current = nextSession
    setSession(nextSession)
  }, [])

  const endSession = useCallback(() => replaceSession(null), [replaceSession])

  // One refresh at a time in this tab, however many requests or effects ask for it. Created once
  // per provider, so React StrictMode's second start-up joins the first refresh.
  const [refreshOnce] = useState(() => shareInFlight(async () => createStaffSession(await requestTokenRefresh())))

  const renewSession = useCallback(async () => {
    const renewed = await refreshOnce()
    replaceSession(renewed)
    return renewed
  }, [refreshOnce, replaceSession])

  useEffect(() => {
    let isCancelled = false
    void restoreSession(renewSession).then((restored) => {
      if (!isCancelled) {
        replaceSession(restored)
        setIsRestoring(false)
      }
    })
    return () => {
      isCancelled = true
    }
  }, [renewSession, replaceSession])

  const signIn = useCallback(
    async (credentials: LoginRequest) => {
      const tokens = await requestLogin({ email: credentials.email.trim(), password: credentials.password })
      replaceSession(createStaffSession(tokens))
    },
    [replaceSession],
  )

  // The backend is told first: if the token were dropped first, a reload could still sign back
  // in with the cookie, on a shared office computer too.
  const signOut = useCallback(async () => {
    await requestLogout()
    endSession()
  }, [endSession])

  const authorizedRequest = useCallback(
    <TResponse,>(request: Omit<JsonRequest, 'accessToken'>) => {
      const sessionAccess: SessionAccess = {
        getSession: () => sessionRef.current,
        renewSession,
        endSession,
      }
      return sendAuthorizedRequest<TResponse>(request, sessionAccess)
    },
    [renewSession, endSession],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ session, isRestoring, signIn, signOut, authorizedRequest }),
    [session, isRestoring, signIn, signOut, authorizedRequest],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
