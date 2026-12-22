import { Link } from 'react-router'
import { describeCreditUnionStatus } from '../creditUnions/describeCreditUnionStatus'
import { formatDate } from '../creditUnions/formatDate'
import { serverStateLabel } from '../creditUnions/serverStateLabel'
import { creditUnionDetailsPath } from '../routes/creditUnionPaths'
import type { CreditUnionCardProps } from './CreditUnionCardProps'
import { StatusBadge } from './StatusBadge'
import styles from './CreditUnionCard.module.css'

// One card of Credit unions C ("Top bar and cards"). The whole card opens the details page.
export function CreditUnionCard({ creditUnion }: CreditUnionCardProps) {
  return (
    <li className={styles.item}>
      <Link to={creditUnionDetailsPath(creditUnion.id)} className={styles.card}>
        <div className={styles.top}>
          <h2 className={styles.name}>{creditUnion.name}</h2>
          <StatusBadge badge={describeCreditUnionStatus(creditUnion)} />
        </div>
        <p className={styles.address}>{creditUnion.backendBaseUrl}</p>
        <dl className={styles.facts}>
          <div>
            <dt>Administrator</dt>
            <dd>{creditUnion.clientName}</dd>
          </div>
          <div>
            <dt>Its server</dt>
            <dd>{serverStateLabel(creditUnion)}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{creditUnion.clientContact}</dd>
          </div>
          <div>
            <dt>Registered</dt>
            <dd>{formatDate(creditUnion.createdAt)}</dd>
          </div>
        </dl>
      </Link>
    </li>
  )
}
