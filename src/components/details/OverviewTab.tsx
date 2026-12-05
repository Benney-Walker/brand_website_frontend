import { describeCreditUnionStatus } from '../../creditUnions/describeCreditUnionStatus'
import { formatDate } from '../../creditUnions/formatDate'
import { StatusBadge } from '../StatusBadge'
import { AdministratorCard } from './AdministratorCard'
import { DetailItem } from './DetailItem'
import { MissingAdministratorCard } from './MissingAdministratorCard'
import type { OverviewTabProps } from './OverviewTabProps'
import styles from './DetailPanels.module.css'

export function OverviewTab({ creditUnion }: OverviewTabProps) {
  return (
    <div className={styles.cards}>
      <section className={styles.card} aria-labelledby="overview-credit-union">
        <h3 id="overview-credit-union" className={styles.cardTitle}>
          Credit union
        </h3>
        <dl className={styles.list}>
          <DetailItem label="Server address">{creditUnion.backendBaseUrl}</DetailItem>
          <DetailItem label="Status">
            <StatusBadge badge={describeCreditUnionStatus(creditUnion)} />
          </DetailItem>
          <DetailItem label="Registered">{formatDate(creditUnion.createdAt)}</DetailItem>
          <DetailItem label="Last updated">{formatDate(creditUnion.updatedAt)}</DetailItem>
          <DetailItem label="Its own server">{creditUnion.backendStatusSynced ? 'Up to date' : 'Not updated yet'}</DetailItem>
        </dl>
      </section>
      {creditUnion.firstAdministratorProvisioned ? (
        <AdministratorCard creditUnion={creditUnion} />
      ) : (
        <MissingAdministratorCard creditUnionId={creditUnion.id} isInactive={creditUnion.status === 'INACTIVE'} />
      )}
    </div>
  )
}
