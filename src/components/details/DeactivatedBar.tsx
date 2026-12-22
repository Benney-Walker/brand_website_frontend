import { createPortal } from 'react-dom'
import { useConsoleNoticeSlot } from '../../console/useConsoleNoticeSlot'
import { formatDate } from '../../creditUnions/formatDate'
import type { DeactivatedBarProps } from './DeactivatedBarProps'
import styles from './DeactivatedBar.module.css'

// Deactivated C ("A bar across the page"), chosen by Ben on 2026-12-22. It is drawn in the
// console's strip under the top bar, so it spans the whole window.
export function DeactivatedBar({ creditUnion, onActivate }: DeactivatedBarProps) {
  const slot = useConsoleNoticeSlot()
  const since = creditUnion.deactivatedAt === null ? '' : ` since ${formatDate(creditUnion.deactivatedAt)}`
  const reason = creditUnion.deactivationReason === null ? '' : ` Reason: ${creditUnion.deactivationReason}`

  const bar = (
    <div className={styles.bar} role="region" aria-label="Deactivated">
      <p className={styles.text}>
        <strong>This credit union is deactivated</strong>
        {since}.{reason}
      </p>
      <button type="button" className={styles.activateButton} onClick={onActivate}>
        Activate
      </button>
    </div>
  )
  // Without the console around it (for example in a test), it simply sits at the top of the page.
  return slot === null ? bar : createPortal(bar, slot)
}
