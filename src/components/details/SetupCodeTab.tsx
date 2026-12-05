import controls from '../../styles/controls.module.css'
import type { SetupCodeTabProps } from './SetupCodeTabProps'
import styles from './DetailPanels.module.css'

export function SetupCodeTab({ onRotate }: SetupCodeTabProps) {
  return (
    <section className={styles.card} aria-labelledby="setup-code-heading">
      <h3 id="setup-code-heading" className={styles.cardTitle}>
        Setup code
      </h3>
      <p className={styles.text}>
        Credit union staff enter the setup code the first time they open a Cash Client app, to connect it to this credit
        union. The code was shown once, when it was issued, and is kept only in a scrambled form, so it can't be shown
        again.
      </p>
      <p className={styles.text}>
        If the code is lost or may have been shared with the wrong people, issue a new one. Devices that are already set
        up keep working; only new setups need the new code.
      </p>
      <div className={styles.actions}>
        <button type="button" className={controls.primaryButton} onClick={onRotate}>
          Rotate setup code
        </button>
      </div>
    </section>
  )
}
