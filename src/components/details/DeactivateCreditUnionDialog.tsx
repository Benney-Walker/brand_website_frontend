import { type FormEvent, useId, useState } from 'react'
import { ApiError } from '../../api/ApiError'
import { hasErrorCode } from '../../api/hasErrorCode'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { changeCreditUnionStatus } from '../../creditUnions/creditUnionApi'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import type { DeactivateCreditUnionDialogProps } from './DeactivateCreditUnionDialogProps'
import styles from './DialogContent.module.css'

// Mirrors the backend's @NotBlank and @Size(max = 500) on the reason.
const REASON_MAX_LENGTH = 500
const REASON_MISSING_MESSAGE = 'Enter the reason for deactivating it.'
const HTTP_BAD_REQUEST = 400

export function DeactivateCreditUnionDialog({ creditUnion, onClose, onDeactivated }: DeactivateCreditUnionDialogProps) {
  const { authorizedRequest } = useAuth()
  const reasonId = useId()
  const reasonHintId = useId()
  const reasonErrorId = useId()
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isDeactivating, setIsDeactivating] = useState(false)
  const trimmedReason = reason.trim()

  const deactivate = async () => {
    setIsDeactivating(true)
    setErrorMessage(null)
    try {
      onDeactivated(
        await changeCreditUnionStatus(authorizedRequest, creditUnion.id, { status: 'DEACTIVATED', reason: trimmedReason }),
      )
    } catch (error) {
      console.warn('Deactivating the credit union failed', error)
      if (!(error instanceof SessionExpiredError)) {
        showFailure(error)
      }
      setIsDeactivating(false)
    }
  }

  const showFailure = (error: unknown) => {
    if (hasErrorCode(error, 'DEACTIVATION_REASON_REQUIRED')) {
      setReasonError(REASON_MISSING_MESSAGE)
      return
    }
    const message = error instanceof ApiError && error.status === HTTP_BAD_REQUEST ? error.body?.message : undefined
    if (typeof message === 'object' && message !== null && 'reason' in message) {
      setReasonError(message.reason)
      return
    }
    setErrorMessage(actionErrorMessage(error))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const error = validateReason(trimmedReason)
    if (error !== null) {
      setReasonError(error)
      document.getElementById(reasonId)?.focus()
      return
    }
    void deactivate()
  }

  const describedBy = [reasonHintId, reasonError === null ? null : reasonErrorId].filter((id) => id !== null).join(' ')

  return (
    <Dialog title={`Deactivate ${creditUnion.name}?`} onClose={onClose} isDismissible={!isDeactivating}>
      <form className={styles.body} onSubmit={handleSubmit} noValidate>
        <ul className={styles.effects}>
          <li>Its apps show a “suspended” screen.</li>
          <li>No new phones or computers can be set up for it.</li>
          <li>Nothing is deleted. You can activate it again at any time.</li>
        </ul>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.field}>
          <label htmlFor={reasonId} className={styles.label}>
            Reason
          </label>
          <textarea
            id={reasonId}
            className={styles.textarea}
            rows={3}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              setReasonError(null)
            }}
            aria-invalid={reasonError !== null}
            aria-describedby={describedBy}
          />
          <p id={reasonHintId} className={styles.hint}>
            Required. Staff see it on this page. {trimmedReason.length}/{REASON_MAX_LENGTH}
          </p>
          {reasonError !== null && (
            <p id={reasonErrorId} className={styles.fieldError}>
              {reasonError}
            </p>
          )}
        </div>
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isDeactivating}>
            Cancel
          </button>
          <button type="submit" className={styles.dangerButton} disabled={isDeactivating} aria-busy={isDeactivating}>
            {isDeactivating ? 'Deactivating…' : 'Deactivate'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

function validateReason(reason: string): string | null {
  if (reason.length === 0) {
    return REASON_MISSING_MESSAGE
  }
  return reason.length > REASON_MAX_LENGTH ? `Keep the reason to ${REASON_MAX_LENGTH} characters or fewer.` : null
}
