import type { CreditUnion } from './CreditUnion'

// Mirrors the backend's SetupCodeResponse. The new code exists only in this response.
export interface SetupCodeRotation {
  readonly creditUnion: CreditUnion
  readonly setupCode: string
}
