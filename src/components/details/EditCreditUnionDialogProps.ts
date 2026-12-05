import type { CreditUnion } from '../../creditUnions/CreditUnion'

export interface EditCreditUnionDialogProps {
  readonly creditUnion: CreditUnion
  readonly onClose: () => void
  readonly onSaved: (creditUnion: CreditUnion) => void
}
