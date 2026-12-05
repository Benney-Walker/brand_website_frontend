import { createContext } from 'react'
import type { AuthContextValue } from './AuthContextValue'

// Null outside AuthProvider, so useAuth can report a missing provider instead of failing silently.
export const AuthContext = createContext<AuthContextValue | null>(null)
