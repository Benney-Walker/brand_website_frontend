import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface NewSetupCodeDialogProps {
  readonly creditUnion: CreditUnion
  readonly onClose: () => void
}
