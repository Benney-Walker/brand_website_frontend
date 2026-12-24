import type { AuthSession } from './AuthSession'

// What an authorized request needs from the session owner (AuthProvider).
export interface SessionAccess {
  readonly getSession: () => AuthSession | null
  // Swaps the cookie for a new access token. Calls made at the same time share one refresh.
  readonly renewSession: () => Promise<AuthSession>
  // Forgets the session in this tab without calling the backend: its cookie is already refused.
  readonly endSession: () => void
}
