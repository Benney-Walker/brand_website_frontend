import { BrandLogo } from './BrandLogo'
import { StatusBadge } from './StatusBadge'
import { LOGIN_PREVIEW_ROWS } from './loginPreviewRows'
import styles from './LoginBrandPanel.module.css'

export function LoginBrandPanel() {
  return (
    <aside className={styles.panel}>
      <BrandLogo tone="light" />
      <div className={styles.middle}>
        <p className={styles.headline}>Every credit union, one console.</p>
        {/* A picture of the console: screen readers skip it because the headline already says it. */}
        <div className={styles.preview} aria-hidden="true">
          <div className={styles.previewHeader}>
            <span className={styles.previewTitle}>Credit unions</span>
            <span className={styles.previewCount}>{LOGIN_PREVIEW_ROWS.length} registered</span>
          </div>
          {LOGIN_PREVIEW_ROWS.map((row) => (
            <div key={row.name} className={styles.previewRow}>
              <span className={styles.previewName}>{row.name}</span>
              <StatusBadge badge={row.badge} />
            </div>
          ))}
        </div>
      </div>
      <p className={styles.tagline}>Register credit unions, hand out setup codes and manage their devices.</p>
    </aside>
  )
}
