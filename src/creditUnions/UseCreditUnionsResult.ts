import type { CreditUnion } from './CreditUnion'

export interface UseCreditUnionsResult {
  readonly creditUnions: readonly CreditUnion[]
  readonly isLoading: boolean
  readonly loadError: string | null
  readonly reload: () => void
}
