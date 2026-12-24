import { useState } from 'react'
import { createPortal } from 'react-dom'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { useConsoleNoticeSlot } from '../../console/useConsoleNoticeSlot'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { missedChangeMessage } from '../../creditUnions/missedChangeMessage'
import { resendStatusChange } from '../../creditUnions/resendStatusChange'
import type { MissedChangeStripProps } from './MissedChangeStripProps'
import styles from './MissedChangeStrip.module.css'

const STILL_MISSED_MESSAGE = 'Its server still couldn’t be reached. Try again later.'

// "Tell its server again" C (an amber strip under the bar), chosen by Ben on 2026-12-24. Shown
// while backendStatus is OFFLINE: the credit union's own server missed the last status command.
export function MissedChangeStrip({ creditUnion, onResent }: MissedChangeStripProps) {
  const { authorizedRequest } = useAuth()
  const slot = useConsoleNoticeSlot()
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const tellAgain = async () => {
    setIsSending(true)
    setErrorMessage(null)
    try {
      const updated = await resendStatusChange(authorizedRequest, creditUnion)
      if (updated.backendStatus !== 'ONLINE') {
        setErrorMessage(STILL_MISSED_MESSAGE)
      }
      onResent(updated)
    } catch (error) {
      console.warn('Sending the status to its server again failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(actionErrorMessage(error))
      }
    }
    setIsSending(false)
  }

  const strip = (
    <div className={styles.strip} role="region" aria-label="Its server missed a change">
      <div className={styles.text}>
        <p className={styles.message}>
          <svg
            className={styles.icon}
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 9v4" />
            <path d="M12 17h.01" />
            <path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
          </svg>
          {missedChangeMessage(creditUnion)}
        </p>
        {errorMessage !== null && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}
      </div>
      <button
        type="button"
        className={styles.button}
        onClick={() => void tellAgain()}
        disabled={isSending}
        aria-busy={isSending}
      >
        {isSending ? 'Telling its server…' : 'Tell its server again'}
      </button>
    </div>
  )
  // Without the console around it (for example in a test), it simply sits at the top of the page.
  return slot === null ? strip : createPortal(strip, slot)
}
