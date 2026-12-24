import type { AuthorizedRequest } from './AuthorizedRequest'
import type { AuthSession } from './AuthSession'
import type { LoginRequest } from './LoginRequest'

export interface AuthContextValue {
  readonly session: AuthSession | null
  // True while the page asks the backend whether its cookie still holds a sign-in.
  readonly isRestoring: boolean
  readonly signIn: (credentials: LoginRequest) => Promise<void>
  // Rejects, and keeps the user signed in, when the backend couldn't be told.
  readonly signOut: () => Promise<void>
  readonly authorizedRequest: AuthorizedRequest
}
