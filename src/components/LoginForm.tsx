import { type FormEvent, useRef, useState } from 'react'
import { loginErrorMessage } from '../auth/loginErrorMessage'
import { useAuth } from '../auth/useAuth'
import type { LoginFormErrors } from './LoginFormErrors'
import { PasswordField } from './PasswordField'
import { hasLoginFormErrors, validateLoginForm } from './validateLoginForm'
import styles from './LoginForm.module.css'

const EMAIL_INPUT_ID = 'login-email'
const EMAIL_ERROR_ID = 'login-email-error'
const PASSWORD_INPUT_ID = 'login-password'
const FORM_ERROR_ID = 'login-form-error'

export function LoginForm() {
  const { signIn } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const emailInputRef = useRef<HTMLInputElement>(null)
  const passwordInputRef = useRef<HTMLInputElement>(null)

  const focusFirstInvalidField = (errors: LoginFormErrors) => {
    const firstInvalidInput = errors.email === undefined ? passwordInputRef.current : emailInputRef.current
    firstInvalidInput?.focus()
  }

  const submitCredentials = async () => {
    setIsSubmitting(true)
    try {
      // On success the login page redirects, so there is nothing more to do here.
      await signIn({ email, password })
    } catch (error) {
      console.warn('Sign-in failed', error)
      setFormError(loginErrorMessage(error))
      setIsSubmitting(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const errors = validateLoginForm(email, password)
    setFieldErrors(errors)
    setFormError(null)
    if (hasLoginFormErrors(errors)) {
      focusFirstInvalidField(errors)
      return
    }
    void submitCredentials()
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate aria-describedby={formError === null ? undefined : FORM_ERROR_ID}>
      <h1 className={styles.heading}>Sign in to the staff console</h1>
      <p className={styles.intro}>Manage credit unions, setup codes and devices.</p>

      {formError !== null && (
        <p id={FORM_ERROR_ID} className={styles.formError} role="alert">
          {formError}
        </p>
      )}

      <div className={styles.field}>
        <label htmlFor={EMAIL_INPUT_ID} className={styles.label}>
          Email
        </label>
        <input
          ref={emailInputRef}
          id={EMAIL_INPUT_ID}
          name="email"
          type="email"
          inputMode="email"
          autoComplete="username"
          spellCheck={false}
          className={styles.input}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={isSubmitting}
          aria-invalid={fieldErrors.email !== undefined}
          aria-describedby={fieldErrors.email === undefined ? undefined : EMAIL_ERROR_ID}
        />
        {fieldErrors.email !== undefined && (
          <p id={EMAIL_ERROR_ID} className={styles.fieldError}>
            {fieldErrors.email}
          </p>
        )}
      </div>

      <PasswordField
        id={PASSWORD_INPUT_ID}
        value={password}
        onChange={setPassword}
        error={fieldErrors.password}
        disabled={isSubmitting}
        inputRef={passwordInputRef}
      />

      <button type="submit" className={styles.submitButton} disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}
