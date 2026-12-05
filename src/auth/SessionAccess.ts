import type { AuthSession } from './AuthSession'

// What an authorized request needs from the session owner (AuthProvider).
export interface SessionAccess {
  readonly getSession: () => AuthSession | null
  readonly replaceSession: (session: AuthSession) => void
  readonly endSession: () => void
}
