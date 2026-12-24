export interface UseSignOutResult {
  readonly signOut: () => void
  readonly isSigningOut: boolean
  readonly errorMessage: string | null
}
