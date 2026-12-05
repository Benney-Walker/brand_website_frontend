import { useState } from 'react'
import controls from '../../styles/controls.module.css'
import { SetupCodeCard } from '../SetupCodeCard'
import { SetupCodeSavedCheck } from '../SetupCodeSavedCheck'
import type { RegistrationSuccessProps } from './RegistrationSuccessProps'
import styles from './RegistrationSuccess.module.css'

export function RegistrationSuccess({ result, administratorName, onDone }: RegistrationSuccessProps) {
  const [hasConfirmedSaved, setHasConfirmedSaved] = useState(false)
  const [showSavedError, setShowSavedError] = useState(false)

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

      <SetupCodeCard setupCode={result.setupCode} />
      <SetupCodeSavedCheck
        isChecked={hasConfirmedSaved}
        onChange={(isChecked) => {
          setHasConfirmedSaved(isChecked)
          setShowSavedError(false)
        }}
        showError={showSavedError}
      />

      <div className={styles.actions}>
        <button type="button" className={controls.primaryButton} onClick={finish}>
          Go to credit unions
        </button>
      </div>
    </div>
  )
}
