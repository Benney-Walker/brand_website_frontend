import { useState } from 'react'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { changeCreditUnionStatus } from '../../creditUnions/creditUnionApi'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import type { ActivateCreditUnionDialogProps } from './ActivateCreditUnionDialogProps'
import styles from './DialogContent.module.css'

export function ActivateCreditUnionDialog({ creditUnion, onClose, onActivated }: ActivateCreditUnionDialogProps) {
  const { authorizedRequest } = useAuth()
  const [isActivating, setIsActivating] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const activate = async () => {
    setIsActivating(true)
    setErrorMessage(null)
    try {
      onActivated(await changeCreditUnionStatus(authorizedRequest, creditUnion.id, { status: 'ACTIVE' }))
    } catch (error) {
      console.warn('Activating the credit union failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(actionErrorMessage(error))
      }
      setIsActivating(false)
    }
  }

  return (
    <Dialog title={`Activate ${creditUnion.name}?`} onClose={onClose} isDismissible={!isActivating}>
      <div className={styles.body}>
        <ul className={styles.effects}>
          <li>Its staff can sign in again, and devices already set up work again.</li>
          <li>New phones and computers can be set up.</li>
          <li>The reason and date of the deactivation are cleared.</li>
        </ul>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isActivating}>
            Cancel
          </button>
          <button
            type="button"
            className={controls.primaryButton}
            onClick={() => void activate()}
            disabled={isActivating}
            aria-busy={isActivating}
          >
            {isActivating ? 'Activating…' : 'Activate'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
