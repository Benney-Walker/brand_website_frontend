import { fieldInputId } from '../../creditUnions/registration/fieldInputId'
import type { SelectFieldProps } from './SelectFieldProps'
import styles from './TextField.module.css'

export function SelectField({ field, label, value, options, placeholder, onChange, error }: SelectFieldProps) {
  const selectId = fieldInputId(field)
  const errorId = `${selectId}-error`

  return (
    <div className={styles.field}>
      <label htmlFor={selectId} className={styles.label}>
        {label}
      </label>
      <select
        id={selectId}
        name={field}
        className={`${styles.input} ${styles.select}`}
        value={value}
        onChange={(event) => onChange(field, event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={error === undefined ? undefined : errorId}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error !== undefined && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
