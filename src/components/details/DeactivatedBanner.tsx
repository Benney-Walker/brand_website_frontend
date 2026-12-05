import { formatDate } from '../../creditUnions/formatDate'
import controls from '../../styles/controls.module.css'
import type { DeactivatedBannerProps } from './DeactivatedBannerProps'
import styles from './StatusBanners.module.css'

// Option A ("Header button and banner"), chosen by Ben on 2026-12-05.
export function DeactivatedBanner({ creditUnion, onActivate }: DeactivatedBannerProps) {
  return (
    <section className={styles.deactivated} aria-label="Deactivated">
      <div className={styles.bannerText}>
        <p className={styles.bannerTitle}>{deactivatedLine(creditUnion.deactivatedAt, creditUnion.deactivatedBy)}</p>
        <p className={styles.bannerDetail}>
          {creditUnion.deactivationReason === null || creditUnion.deactivationReason.trim().length === 0
            ? 'No reason was given.'
            : `Reason: ${creditUnion.deactivationReason}`}
        </p>
        <p className={styles.bannerDetail}>Its staff are blocked and no new devices can be set up.</p>
      </div>
      <button type="button" className={controls.primaryButton} onClick={onActivate}>
        Activate
      </button>
    </section>
  )
}

function deactivatedLine(deactivatedAt: string | null, deactivatedBy: string | null): string {
  const when = deactivatedAt === null ? 'Deactivated' : `Deactivated on ${formatDate(deactivatedAt)}`
  return deactivatedBy === null ? when : `${when} by ${deactivatedBy}`
}
