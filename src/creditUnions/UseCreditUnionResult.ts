import type { CreditUnion } from './CreditUnion'

export interface UseCreditUnionResult {
  readonly creditUnion: CreditUnion | null
  readonly isLoading: boolean
  readonly loadError: string | null
  // True when loading worked but no credit union has this ID.
  readonly isMissing: boolean
  readonly replaceCreditUnion: (creditUnion: CreditUnion) => void
  readonly reload: () => void
}
