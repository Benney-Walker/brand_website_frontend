import { useState } from 'react'
import controls from '../../styles/controls.module.css'
import type { CopyState } from './CopyState'
import type { RegistrationSuccessProps } from './RegistrationSuccessProps'
import styles from './RegistrationSuccess.module.css'

const SAVED_CHECKBOX_ID = 'setup-code-saved'
const SAVED_ERROR_ID = 'setup-code-saved-error'

export function RegistrationSuccess({ result, administratorName, onDone }: RegistrationSuccessProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const [hasConfirmedSaved, setHasConfirmedSaved] = useState(false)
  const [showSavedError, setShowSavedError] = useState(false)

  const copySetupCode = async () => {
    try {
      await navigator.clipboard.writeText(result.setupCode)
      setCopyState('copied')
    } catch (error) {
      console.warn('Copying the setup code failed', error)
      setCopyState('failed')
    }
  }

  const finish = () => {
    // The code can't be shown again, so leaving needs an explicit confirmation.
    if (!hasConfirmedSaved) {
      setShowSavedError(true)
      return
    }
    onDone()
  }

  return (
    <div className={styles.success}>
      <h2 className={styles.title} tabIndex={-1}>
        {result.creditUnion.name} is registered
      </h2>
      {result.administratorAlreadyExisted || result.staffId === null ? (
        <p className={styles.text}>
          This credit union's administrator was already set up, probably by an earlier attempt. Their staff ID was sent
          to them by SMS.
        </p>
      ) : (
        <p className={styles.text}>
          {administratorName} is its first administrator, with staff ID <strong>{result.staffId}</strong>. They'll get
          an SMS with the staff ID and a link to set their password.
        </p>
      )}

      <section className={styles.codeCard} aria-labelledby="setup-code-label">
        <p id="setup-code-label" className={styles.codeLabel}>
          Setup code
        </p>
        <p className={styles.code}>{result.setupCode}</p>
        <button type="button" className={controls.secondaryButton} onClick={copySetupCode}>
          {copyState === 'copied' ? 'Copied' : 'Copy code'}
        </button>
        <p className={styles.copyStatus} role="status">
          {copyState === 'failed' ? 'Couldn’t copy automatically. Select the code and copy it.' : ''}
        </p>
        <p className={styles.warning}>
          Save this code now. It won't be shown again. The credit union's staff enter it in the Cash Client apps to
          connect them to this credit union. If it's lost, a new code can be issued.
        </p>
      </section>

      <div className={styles.confirm}>
        <label htmlFor={SAVED_CHECKBOX_ID} className={styles.checkboxLabel}>
          <input
            id={SAVED_CHECKBOX_ID}
            type="checkbox"
            checked={hasConfirmedSaved}
            onChange={(event) => {
              setHasConfirmedSaved(event.target.checked)
              setShowSavedError(false)
            }}
            aria-describedby={showSavedError ? SAVED_ERROR_ID : undefined}
          />
          I've saved the setup code
        </label>
        {showSavedError && (
          <p id={SAVED_ERROR_ID} className={styles.savedError} role="alert">
            Confirm you've saved the setup code first. It can't be shown again.
          </p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="button" className={controls.primaryButton} onClick={finish}>
          Go to credit unions
        </button>
      </div>
    </div>
  )
}
