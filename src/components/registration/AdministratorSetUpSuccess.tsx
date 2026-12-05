import controls from '../../styles/controls.module.css'
import type { AdministratorSetUpSuccessProps } from './AdministratorSetUpSuccessProps'
import styles from './RegistrationSuccess.module.css'

export function AdministratorSetUpSuccess({ result, administratorName, onDone }: AdministratorSetUpSuccessProps) {
  return (
    <div className={styles.success}>
      <h2 className={styles.title}>{result.creditUnion.name} has an administrator</h2>
      {result.administratorAlreadyExisted || result.staffId === null ? (
        <p className={styles.text}>
          The administrator was already set up, probably by an earlier attempt. Their staff ID was sent to them by SMS.
        </p>
      ) : (
        <p className={styles.text}>
          {administratorName} is now its administrator, with staff ID <strong>{result.staffId}</strong>. They'll get an
          SMS with the staff ID and a link to set their password.
        </p>
      )}
      <div className={styles.actions}>
        <button type="button" className={controls.primaryButton} onClick={onDone}>
          Back to {result.creditUnion.name}
        </button>
      </div>
    </div>
  )
}
