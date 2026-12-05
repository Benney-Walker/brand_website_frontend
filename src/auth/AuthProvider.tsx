import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { JsonRequest } from '../api/JsonRequest'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContextValue'
import type { AuthProviderProps } from './AuthProviderProps'
import type { AuthSession } from './AuthSession'
import { requestLogin } from './authApi'
import type { LoginRequest } from './LoginRequest'
import { restoreSession } from './restoreSession'
import type { SessionAccess } from './SessionAccess'
import { sendAuthorizedRequest } from './sendAuthorizedRequest'
import { clearSession, saveSession } from './sessionStorageStore'
import { createStaffSession } from './staffSession'

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isRestoring, setIsRestoring] = useState(true)
  // Requests that are already in flight must see a renewed token, not the one from their render.
  const sessionRef = useRef<AuthSession | null>(null)

  const replaceSession = useCallback((nextSession: AuthSession) => {
    saveSession(nextSession)
    sessionRef.current = nextSession
    setSession(nextSession)
  }, [])

  const signOut = useCallback(() => {
    clearSession()
    sessionRef.current = null
    setSession(null)
  }, [])

  useEffect(() => {
    let isCancelled = false
    restoreSession(Date.now()).then((restored) => {
      if (!isCancelled) {
        sessionRef.current = restored
        setSession(restored)
        setIsRestoring(false)
      }
    })
    return () => {
      isCancelled = true
    }
  }, [])

  const signIn = useCallback(
    async (credentials: LoginRequest) => {
      const tokens = await requestLogin({ email: credentials.email.trim(), password: credentials.password })
      replaceSession(createStaffSession(tokens))
    },
    [replaceSession],
  )

  const authorizedRequest = useCallback(
    <TResponse,>(request: Omit<JsonRequest, 'accessToken'>) => {
      const sessionAccess: SessionAccess = {
        getSession: () => sessionRef.current,
        replaceSession,
        endSession: signOut,
      }
      return sendAuthorizedRequest<TResponse>(request, sessionAccess)
    },
    [replaceSession, signOut],
  )

  const value = useMemo<AuthContextValue>(
    () => ({ session, isRestoring, signIn, signOut, authorizedRequest }),
    [session, isRestoring, signIn, signOut, authorizedRequest],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
