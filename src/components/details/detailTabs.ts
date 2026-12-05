import type { DetailTab } from './DetailTab'
import type { DetailTabKey } from './DetailTabKey'

export const DETAIL_TABS: readonly DetailTab[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'devices', label: 'Devices' },
  { key: 'setup-code', label: 'Setup code' },
]

export const DEFAULT_DETAIL_TAB: DetailTabKey = 'overview'

// The tab lives in the address (?tab=devices) so a link or the back button reopens the same tab.
export function parseDetailTab(value: string | null): DetailTabKey {
  return DETAIL_TABS.find((tab) => tab.key === value)?.key ?? DEFAULT_DETAIL_TAB
}

export function tabElementId(key: DetailTabKey): string {
  return `detail-tab-${key}`
}

export function panelElementId(key: DetailTabKey): string {
  return `detail-panel-${key}`
}
