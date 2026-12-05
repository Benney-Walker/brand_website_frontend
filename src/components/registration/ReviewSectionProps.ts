import type { ReactNode } from 'react'

export interface ReviewSectionProps {
  readonly title: string
  readonly onEdit: () => void
  readonly children: ReactNode
}
