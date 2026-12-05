import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface RotateSetupCodeDialogProps {
  readonly creditUnion: CreditUnion
  readonly onClose: () => void
  readonly onRotated: (creditUnion: CreditUnion) => void
}
