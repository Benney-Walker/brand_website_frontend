import type { KeyboardEvent } from 'react'
import type { CreditUnionTabsProps } from './CreditUnionTabsProps'
import type { DetailTabKey } from './DetailTabKey'
import { DETAIL_TABS, panelElementId, tabElementId } from './detailTabs'
import styles from './CreditUnionTabs.module.css'

// Follows the ARIA tabs pattern: one tab stop, arrow keys move between tabs.
export function CreditUnionTabs({ activeTab, deviceCount, onSelect }: CreditUnionTabsProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nextTab = tabForKey(event.key, activeTab)
    if (nextTab === null) {
      return
    }
    event.preventDefault()
    onSelect(nextTab)
    document.getElementById(tabElementId(nextTab))?.focus()
  }

  return (
    <div role="tablist" aria-label="Credit union sections" className={styles.tabs} onKeyDown={handleKeyDown}>
      {DETAIL_TABS.map((tab) => {
        const isActive = tab.key === activeTab
        return (
          <button
            key={tab.key}
            id={tabElementId(tab.key)}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={panelElementId(tab.key)}
            tabIndex={isActive ? 0 : -1}
            className={isActive ? `${styles.tab} ${styles.active}` : styles.tab}
            onClick={() => onSelect(tab.key)}
          >
            {tabLabel(tab.key, tab.label, deviceCount)}
          </button>
        )
      })}
    </div>
  )
}

// One text string, so screen readers announce the count as part of the tab's name.
function tabLabel(key: DetailTabKey, label: string, deviceCount: number | null): string {
  return key === 'devices' && deviceCount !== null ? `${label} (${deviceCount})` : label
}

function tabForKey(key: string, activeTab: DetailTabKey): DetailTabKey | null {
  const currentIndex = DETAIL_TABS.findIndex((tab) => tab.key === activeTab)
  const lastIndex = DETAIL_TABS.length - 1
  switch (key) {
    case 'ArrowRight':
      return DETAIL_TABS[currentIndex === lastIndex ? 0 : currentIndex + 1].key
    case 'ArrowLeft':
      return DETAIL_TABS[currentIndex === 0 ? lastIndex : currentIndex - 1].key
    case 'Home':
      return DETAIL_TABS[0].key
    case 'End':
      return DETAIL_TABS[lastIndex].key
    default:
      return null
  }
}
