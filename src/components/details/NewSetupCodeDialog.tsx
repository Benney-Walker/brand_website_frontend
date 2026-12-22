import { useState } from 'react'
import { useNavigate } from 'react-router'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { createSetupCode } from '../../creditUnions/creditUnionApi'
import { ROUTE_PATHS } from '../../routes/routePaths'
import type { SetupCodeSheetState } from '../../setupCodes/SetupCodeSheetState'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import type { NewSetupCodeDialogProps } from './NewSetupCodeDialogProps'
import styles from './DialogContent.module.css'

// New setup code: confirm here, then the handover sheet shows the code.
export function NewSetupCodeDialog({ creditUnion, onClose }: NewSetupCodeDialogProps) {
  const { authorizedRequest } = useAuth()
  const navigate = useNavigate()
  const [isCreating, setIsCreating] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const create = async () => {
    setIsCreating(true)
    setErrorMessage(null)
    try {
      const created = await createSetupCode(authorizedRequest, creditUnion.id)
      const sheet: SetupCodeSheetState = {
        reason: 'newCode',
        creditUnionId: creditUnion.id,
        creditUnionName: creditUnion.name,
        setupCode: created.setupCode,
        setupCodeSmsSent: created.setupCodeSmsSent,
        administratorName: creditUnion.clientName,
        administratorPhone: creditUnion.clientContact,
        staffId: null,
      }
      navigate(ROUTE_PATHS.setupCodeSheet, { state: sheet })
    } catch (error) {
      console.warn('Making a new setup code failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(actionErrorMessage(error))
      }
      setIsCreating(false)
    }
  }

  return (
    <Dialog title={`Make a new setup code for ${creditUnion.name}?`} onClose={onClose} isDismissible={!isCreating}>
      <div className={styles.body}>
        <ul className={styles.effects}>
          <li>The current code stops working straight away.</li>
          <li>Phones and computers already set up keep working.</li>
          <li>
            The new code is texted to {creditUnion.clientName} on {creditUnion.clientContact}.
          </li>
        </ul>
        <p className={styles.text}>Do this if the code was lost or shared with the wrong person.</p>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isCreating}>
            Cancel
          </button>
          <button
            type="button"
            className={controls.primaryButton}
            onClick={() => void create()}
            disabled={isCreating}
            aria-busy={isCreating}
          >
            {isCreating ? 'Making the code…' : 'Make new code'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
