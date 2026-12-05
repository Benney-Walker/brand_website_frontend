import { useState } from 'react'
import type { PasswordFieldProps } from './PasswordFieldProps'
import styles from './LoginForm.module.css'

export function PasswordField({ id, value, onChange, error, disabled, inputRef }: PasswordFieldProps) {
  const [isVisible, setIsVisible] = useState(false)
  const errorId = `${id}-error`

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        Password
      </label>
      <div className={styles.passwordControl}>
        <input
          ref={inputRef}
          id={id}
          name="password"
          type={isVisible ? 'text' : 'password'}
          autoComplete="current-password"
          className={styles.input}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          aria-invalid={error !== undefined}
          aria-describedby={error === undefined ? undefined : errorId}
        />
        <button
          type="button"
          className={styles.revealButton}
          onClick={() => setIsVisible((visible) => !visible)}
          aria-controls={id}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
        >
          {isVisible ? 'Hide' : 'Show'}
        </button>
      </div>
      {error !== undefined && (
        <p id={errorId} className={styles.fieldError}>
          {error}
        </p>
      )}
    </div>
  )
}
