import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface DeactivatedBannerProps {
  readonly creditUnion: CreditUnion
  readonly onActivate: () => void
}
