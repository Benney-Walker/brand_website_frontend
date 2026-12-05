import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface DeactivateCreditUnionDialogProps {
  readonly creditUnion: CreditUnion
  readonly onClose: () => void
  readonly onDeactivated: (creditUnion: CreditUnion) => void
}
