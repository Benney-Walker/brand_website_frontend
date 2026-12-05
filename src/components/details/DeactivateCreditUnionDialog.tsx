import { type FormEvent, useId, useState } from 'react'
import { ApiError } from '../../api/ApiError'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { deactivateCreditUnion } from '../../creditUnions/creditUnionApi'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import type { DeactivateCreditUnionDialogProps } from './DeactivateCreditUnionDialogProps'
import styles from './DialogContent.module.css'

// Mirrors the backend's @Size(max = 500) on the reason.
const REASON_MAX_LENGTH = 500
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
      const request = trimmedReason.length > 0 ? { reason: trimmedReason } : {}
      onDeactivated(await deactivateCreditUnion(authorizedRequest, creditUnion.id, request))
    } catch (error) {
      console.warn('Deactivating the credit union failed', error)
      if (!(error instanceof SessionExpiredError)) {
        showFailure(error)
      }
      setIsDeactivating(false)
    }
  }

  const showFailure = (error: unknown) => {
    const fieldMessages = error instanceof ApiError && error.status === HTTP_BAD_REQUEST ? error.body?.message : undefined
    if (typeof fieldMessages === 'object' && fieldMessages !== null && 'reason' in fieldMessages) {
      setReasonError(fieldMessages.reason)
      return
    }
    setErrorMessage(actionErrorMessage(error))
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (trimmedReason.length > REASON_MAX_LENGTH) {
      setReasonError(`Keep the reason to ${REASON_MAX_LENGTH} characters or fewer.`)
      document.getElementById(reasonId)?.focus()
      return
    }
    void deactivate()
  }

  const describedBy = [reasonHintId, reasonError === null ? null : reasonErrorId].filter((id) => id !== null).join(' ')

  return (
    <Dialog title={`Deactivate ${creditUnion.name}?`} onClose={onClose} isDismissible={!isDeactivating}>
      <form className={styles.body} onSubmit={handleSubmit} noValidate>
        <p className={styles.text}>
          Its staff will be signed out and blocked: the Cash Client apps show a "suspended" screen, no new devices can
          be set up, and its own server refuses requests. Nothing is deleted, and you can activate it again at any time.
        </p>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.field}>
          <label htmlFor={reasonId} className={styles.label}>
            Reason <span className={styles.optional}>(optional)</span>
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
            Other staff see this on the credit union's page. {trimmedReason.length}/{REASON_MAX_LENGTH}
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
