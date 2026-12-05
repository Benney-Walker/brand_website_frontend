import { useState } from 'react'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { rotateSetupCode } from '../../creditUnions/creditUnionApi'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import { SetupCodeCard } from '../SetupCodeCard'
import { SetupCodeSavedCheck } from '../SetupCodeSavedCheck'
import type { RotateSetupCodeDialogProps } from './RotateSetupCodeDialogProps'
import styles from './DialogContent.module.css'

export function RotateSetupCodeDialog({ creditUnion, onClose, onRotated }: RotateSetupCodeDialogProps) {
  const { authorizedRequest } = useAuth()
  const [isRotating, setIsRotating] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [newSetupCode, setNewSetupCode] = useState<string | null>(null)
  const [hasConfirmedSaved, setHasConfirmedSaved] = useState(false)
  const [showSavedError, setShowSavedError] = useState(false)

  const rotate = async () => {
    setIsRotating(true)
    setErrorMessage(null)
    try {
      const rotation = await rotateSetupCode(authorizedRequest, creditUnion.id)
      setNewSetupCode(rotation.setupCode)
      onRotated(rotation.creditUnion)
    } catch (error) {
      console.warn('Rotating the setup code failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(actionErrorMessage(error))
      }
    } finally {
      setIsRotating(false)
    }
  }

  const finish = () => {
    // The new code can't be shown again, so closing needs an explicit confirmation.
    if (!hasConfirmedSaved) {
      setShowSavedError(true)
      return
    }
    onClose()
  }

  if (newSetupCode !== null) {
    return (
      <Dialog title="New setup code" onClose={finish} isDismissible>
        <div className={styles.body}>
          <p className={styles.text}>
            The old code no longer works for new setups. Share this one with <strong>{creditUnion.name}</strong>.
          </p>
          <SetupCodeCard setupCode={newSetupCode} />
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
              Done
            </button>
          </div>
        </div>
      </Dialog>
    )
  }

  return (
    <Dialog title="Rotate setup code?" onClose={onClose} isDismissible={!isRotating}>
      <div className={styles.body}>
        <p className={styles.text}>
          A new setup code will be issued for <strong>{creditUnion.name}</strong>. The current code stops working for
          new setups straight away. Devices that are already set up keep working.
        </p>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isRotating}>
            Cancel
          </button>
          <button
            type="button"
            className={controls.primaryButton}
            onClick={() => void rotate()}
            disabled={isRotating}
            aria-busy={isRotating}
          >
            {isRotating ? 'Issuing…' : 'Issue new code'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
