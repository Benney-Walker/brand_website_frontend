import { Link } from 'react-router'
import { setUpAdministratorPath } from '../../routes/creditUnionPaths'
import controls from '../../styles/controls.module.css'
import type { MissingAdministratorCardProps } from './MissingAdministratorCardProps'
import styles from './DetailPanels.module.css'

export function MissingAdministratorCard({ creditUnionId, isInactive }: MissingAdministratorCardProps) {
  return (
    <section className={styles.card} aria-labelledby="overview-administrator">
      <h3 id="overview-administrator" className={styles.cardTitle}>
        Administrator
      </h3>
      {isInactive ? (
        <p className={styles.text}>
          This credit union has no administrator yet. Activate it first, then set one up.
        </p>
      ) : (
        <>
          <p className={styles.text}>
            This credit union has no administrator yet. Set one up so its staff can sign in to the Cash Client apps.
          </p>
          <div className={styles.actions}>
            <Link to={setUpAdministratorPath(creditUnionId)} className={controls.primaryButton}>
              Set up administrator
            </Link>
          </div>
        </>
      )}
    </section>
  )
}
