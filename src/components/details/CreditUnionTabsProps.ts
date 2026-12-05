import type { DetailTabKey } from './DetailTabKey'

export interface CreditUnionTabsProps {
  readonly activeTab: DetailTabKey
  // Null until the devices have loaded.
  readonly deviceCount: number | null
  readonly onSelect: (tab: DetailTabKey) => void
}
