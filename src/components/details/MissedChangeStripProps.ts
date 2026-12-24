import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface MissedChangeStripProps {
  readonly creditUnion: CreditUnion
  // Called with the credit union as the backend answers, whether its server got it this time or not.
  readonly onResent: (updated: CreditUnion) => void
}
