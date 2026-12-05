import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface StatusSyncWarningProps {
  readonly creditUnion: CreditUnion
  readonly isRetrying: boolean
  readonly retryError: string | null
  readonly onRetry: () => void
}
