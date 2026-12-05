import type { ReactNode } from 'react'

export interface DialogProps {
  readonly title: string
  readonly onClose: () => void
  // False while a request is running, so Escape can't hide a dialog mid-save.
  readonly isDismissible: boolean
  readonly children: ReactNode
}
