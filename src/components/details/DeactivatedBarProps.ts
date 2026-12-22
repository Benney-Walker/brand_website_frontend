import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface DeactivatedBarProps {
  readonly creditUnion: CreditUnion
  readonly onActivate: () => void
}
