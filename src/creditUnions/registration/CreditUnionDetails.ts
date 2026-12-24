// Mirrors the backend's CreditUnionRequest (registration and editing).
export interface CreditUnionDetails {
  readonly unionName: string
  readonly mainBranchName: string
  readonly backendBaseUrl: string
  // Its own password reset website, which the desktop app opens for "Forgot password?".
  readonly passwordResetUrl: string
}
