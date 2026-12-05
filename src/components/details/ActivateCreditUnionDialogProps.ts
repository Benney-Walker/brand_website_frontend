import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface ActivateCreditUnionDialogProps {
  readonly creditUnion: CreditUnion
  readonly onClose: () => void
  readonly onActivated: (creditUnion: CreditUnion) => void
}
