import type { StatusSyncWarningProps } from './StatusSyncWarningProps'
import styles from './StatusBanners.module.css'

// Shown when the credit union's own backend hasn't confirmed the status set here. The status here
// already applies; only the credit union's server lags, so the wording says what that means.
export function StatusSyncWarning({ creditUnion, isRetrying, retryError, onRetry }: StatusSyncWarningProps) {
  const consequence =
    creditUnion.status === 'INACTIVE'
      ? 'It isn’t blocking its staff yet. The apps and device setups are blocked already.'
      : 'It may still be refusing its staff, even though access is restored here.'

  return (
    <section className={styles.syncWarning} aria-label="Server not updated">
      <div className={styles.bannerText}>
        <p className={styles.bannerTitle}>{creditUnion.name}’s own server hasn’t been updated.</p>
        <p className={styles.bannerDetail}>{consequence}</p>
        {creditUnion.backendStatusSyncError !== null && (
          <p className={styles.bannerDetail}>Server said: {creditUnion.backendStatusSyncError}</p>
        )}
        {retryError !== null && (
          <p className={styles.retryError} role="alert">
            {retryError}
          </p>
        )}
      </div>
      <button type="button" className={styles.retryButton} onClick={onRetry} disabled={isRetrying} aria-busy={isRetrying}>
        {isRetrying ? 'Retrying…' : 'Retry'}
      </button>
    </section>
  )
}
