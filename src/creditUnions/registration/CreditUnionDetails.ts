// Mirrors the backend's CreditUnionRequest (registration and editing).
export interface CreditUnionDetails {
  readonly unionName: string
  readonly mainBranchName: string
  readonly backendBaseUrl: string
}
