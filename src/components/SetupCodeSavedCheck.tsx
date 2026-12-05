import { useId } from 'react'
import type { SetupCodeSavedCheckProps } from './SetupCodeSavedCheckProps'
import styles from './SetupCodeSavedCheck.module.css'

export function SetupCodeSavedCheck({ isChecked, onChange, showError }: SetupCodeSavedCheckProps) {
  const checkboxId = useId()
  const errorId = useId()

  return (
    <div className={styles.confirm}>
      <label htmlFor={checkboxId} className={styles.checkboxLabel}>
        <input
          id={checkboxId}
          type="checkbox"
          checked={isChecked}
          onChange={(event) => onChange(event.target.checked)}
          aria-describedby={showError ? errorId : undefined}
        />
        I've saved the setup code
      </label>
      {showError && (
        <p id={errorId} className={styles.savedError} role="alert">
          Confirm you've saved the setup code first. It can't be shown again.
        </p>
      )}
    </div>
  )
}
