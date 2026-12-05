import type { CreditUnion } from '../../creditUnions/CreditUnion'
import { formatDate } from '../../creditUnions/formatDate'
import type { AdministratorCardProps } from './AdministratorCardProps'
import { DetailItem } from './DetailItem'
import styles from './DetailPanels.module.css'

const NOT_RECORDED = 'Not recorded'

export function AdministratorCard({ creditUnion }: AdministratorCardProps) {
  return (
    <section className={styles.card} aria-labelledby="overview-administrator">
      <h3 id="overview-administrator" className={styles.cardTitle}>
        Administrator
      </h3>
      <dl className={styles.list}>
        <DetailItem label="Name">{creditUnion.contactName ?? NOT_RECORDED}</DetailItem>
        {/* Null when the administrator already existed; their staff ID is only in the SMS. */}
        <DetailItem label="Staff ID">{creditUnion.firstAdministratorStaffId ?? 'Sent to them by SMS'}</DetailItem>
        <DetailItem label="Phone">{creditUnion.contactPhone ?? NOT_RECORDED}</DetailItem>
        <DetailItem label="Email">{creditUnion.contactEmail ?? NOT_RECORDED}</DetailItem>
        <DetailItem label="Set up">{setUpDate(creditUnion)}</DetailItem>
      </dl>
    </section>
  )
}

function setUpDate(creditUnion: CreditUnion): string {
  return creditUnion.firstAdministratorProvisionedAt === null
    ? NOT_RECORDED
    : formatDate(creditUnion.firstAdministratorProvisionedAt)
}
