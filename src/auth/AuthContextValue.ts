import type { AuthorizedRequest } from './AuthorizedRequest'
import type { AuthSession } from './AuthSession'
import type { LoginRequest } from './LoginRequest'

export interface AuthContextValue {
  readonly session: AuthSession | null
  // True while a stored session is being checked after a page load.
  readonly isRestoring: boolean
  readonly signIn: (credentials: LoginRequest) => Promise<void>
  readonly signOut: () => void
  readonly authorizedRequest: AuthorizedRequest
}
