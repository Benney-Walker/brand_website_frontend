import { fieldInputId } from '../../creditUnions/registration/fieldInputId'
import type { TextFieldProps } from './TextFieldProps'
import styles from './TextField.module.css'

export function TextField({
  field,
  label,
  value,
  onChange,
  error,
  hint,
  type = 'text',
  autoComplete,
  inputMode,
  isOptional = false,
  max,
}: TextFieldProps) {
  const inputId = fieldInputId(field)
  const hintId = `${inputId}-hint`
  const errorId = `${inputId}-error`
  const describedBy = [hint === undefined ? null : hintId, error === undefined ? null : errorId]
    .filter((id) => id !== null)
    .join(' ')

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
        {isOptional && <span className={styles.optional}> (optional)</span>}
      </label>
      {hint !== undefined && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
      <input
        id={inputId}
        name={field}
        type={type}
        className={styles.input}
        value={value}
        onChange={(event) => onChange(field, event.target.value)}
        autoComplete={autoComplete}
        inputMode={inputMode}
        max={max}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy.length > 0 ? describedBy : undefined}
      />
      {error !== undefined && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
