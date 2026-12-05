import { useCallback, useEffect, useMemo, useState } from 'react'
import { AuthContext } from './AuthContext'
import type { AuthContextValue } from './AuthContextValue'
import type { AuthProviderProps } from './AuthProviderProps'
import type { AuthSession } from './AuthSession'
import { requestLogin } from './authApi'
import type { LoginRequest } from './LoginRequest'
import { restoreSession } from './restoreSession'
import { clearSession, saveSession } from './sessionStorageStore'
import { createStaffSession } from './staffSession'

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(null)
  const [isRestoring, setIsRestoring] = useState(true)

  useEffect(() => {
    let isCancelled = false
    restoreSession(Date.now()).then((restored) => {
      if (!isCancelled) {
        setSession(restored)
        setIsRestoring(false)
      }
    })
    return () => {
      isCancelled = true
    }
  }, [])

  const signIn = useCallback(async (credentials: LoginRequest) => {
    const tokens = await requestLogin({ email: credentials.email.trim(), password: credentials.password })
    const staffSession = createStaffSession(tokens)
    saveSession(staffSession)
    setSession(staffSession)
  }, [])

  const signOut = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({ session, isRestoring, signIn, signOut }),
    [session, isRestoring, signIn, signOut],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
