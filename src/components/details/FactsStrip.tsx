import { formatDateTime } from '../../creditUnions/formatDateTime'
import { serverStateLabel } from '../../creditUnions/serverStateLabel'
import type { FactsStripProps } from './FactsStripProps'
import styles from './FactsStrip.module.css'

// The four facts under the name, from Details C ("Facts strip, devices first").
export function FactsStrip({ creditUnion }: FactsStripProps) {
  const branch = creditUnion.location === null ? creditUnion.mainBranchName : `${creditUnion.mainBranchName}, ${creditUnion.location}`

  return (
    <dl className={styles.strip}>
      <div className={styles.fact}>
        <dt>Its server</dt>
        <dd>
          <span className={serverDotClass(creditUnion.isProvisioned, creditUnion.backendStatus)} aria-hidden="true" />
          {serverStateLabel(creditUnion)}
        </dd>
      </div>
      <div className={styles.fact}>
        <dt>Main branch</dt>
        <dd>{branch}</dd>
      </div>
      <div className={styles.fact}>
        <dt>Administrator</dt>
        <dd>
          {creditUnion.clientName}, {creditUnion.clientContact}
        </dd>
      </div>
      <div className={styles.fact}>
        <dt>Set up</dt>
        <dd>{creditUnion.provisionedAt === null ? 'Not yet' : formatDateTime(creditUnion.provisionedAt)}</dd>
      </div>
    </dl>
  )
}

function serverDotClass(isProvisioned: boolean, backendStatus: string | null): string {
  return isProvisioned && backendStatus === 'ONLINE' ? `${styles.dot} ${styles.online}` : styles.dot
}
