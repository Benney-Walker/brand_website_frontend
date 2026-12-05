import { Link } from 'react-router'
import { describeCreditUnionStatus } from '../creditUnions/describeCreditUnionStatus'
import { formatDate } from '../creditUnions/formatDate'
import { creditUnionDetailsPath } from '../routes/creditUnionPaths'
import type { CreditUnionsTableProps } from './CreditUnionsTableProps'
import { StatusBadge } from './StatusBadge'
import styles from './CreditUnionsTable.module.css'

export function CreditUnionsTable({ creditUnions }: CreditUnionsTableProps) {
  return (
    <div className={styles.scroller}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Contact</th>
            <th scope="col">Status</th>
            <th scope="col">Registered</th>
          </tr>
        </thead>
        <tbody>
          {creditUnions.map((creditUnion) => (
            <tr key={creditUnion.id}>
              <td>
                <Link to={creditUnionDetailsPath(creditUnion.id)} className={styles.name}>
                  {creditUnion.name}
                </Link>
                <span className={styles.secondary}>{creditUnion.backendBaseUrl}</span>
              </td>
              <td>
                {creditUnion.contactName === null ? (
                  <span className={styles.secondary}>No contact yet</span>
                ) : (
                  <>
                    <span>{creditUnion.contactName}</span>
                    <span className={styles.secondary}>{creditUnion.contactPhone}</span>
                  </>
                )}
              </td>
              <td>
                <StatusBadge badge={describeCreditUnionStatus(creditUnion)} />
              </td>
              <td className={styles.date}>{formatDate(creditUnion.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
