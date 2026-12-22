import { useState } from 'react'
import { useNavigate } from 'react-router'
import { creditUnionDetailsPath } from '../../routes/creditUnionPaths'
import type { SetupCodeSheetState } from '../../setupCodes/SetupCodeSheetState'
import controls from '../../styles/controls.module.css'
import { BrandLogo } from '../BrandLogo'
import type { CopyState } from '../registration/CopyState'
import { SetupCodeSavedCheck } from '../SetupCodeSavedCheck'
import type { SetupCodeSheetProps } from './SetupCodeSheetProps'
import styles from './SetupCodeSheet.module.css'

const SHEET_DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

// Setup code C ("A handover sheet to print"), chosen by Ben on 2026-12-22.
export function SetupCodeSheet({ sheet }: SetupCodeSheetProps) {
  const navigate = useNavigate()
  const [copyState, setCopyState] = useState<CopyState>('idle')
  const [isSaved, setIsSaved] = useState(false)
  const [showSavedError, setShowSavedError] = useState(false)
  const [today] = useState(() => SHEET_DATE_FORMAT.format(new Date()))

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(sheet.setupCode)
      setCopyState('copied')
    } catch (error) {
      console.warn('Copying the setup code failed', error)
      setCopyState('failed')
    }
  }

  const finish = () => {
    if (!isSaved) {
      setShowSavedError(true)
      return
    }
    // Replacing the history entry means Back can't bring the code up again.
    navigate(creditUnionDetailsPath(sheet.creditUnionId), { replace: true })
  }

  return (
    <div className={styles.page}>
      <div className={styles.controls}>
        <h1 className={styles.title}>{headline(sheet)}</h1>
        <p className={styles.body}>{explanation(sheet)}</p>
        {!sheet.setupCodeSmsSent && (
          <p className={styles.smsFailed} role="alert">
            <strong>The SMS couldn’t be sent.</strong> Give this code to {sheet.administratorName} yourself.
          </p>
        )}
        <div className={styles.buttons}>
          <button type="button" className={controls.primaryButton} onClick={() => window.print()}>
            Print sheet
          </button>
          <button type="button" className={controls.secondaryButton} onClick={() => void copyCode()}>
            {copyState === 'copied' ? 'Copied' : 'Copy code'}
          </button>
        </div>
        <p className={styles.copyStatus} role="status">
          {copyState === 'failed' ? 'Couldn’t copy automatically. Select the code on the sheet and copy it.' : ''}
        </p>
        <SetupCodeSavedCheck
          isChecked={isSaved}
          onChange={(isChecked) => {
            setIsSaved(isChecked)
            setShowSavedError(false)
          }}
          showError={showSavedError}
        />
        <div>
          <button type="button" className={controls.primaryButton} onClick={finish}>
            Done
          </button>
        </div>
      </div>

      <article className={styles.sheet} aria-label="Handover sheet">
        <div className={styles.sheetTop}>
          <BrandLogo />
          <span className={styles.sheetDate}>{today}</span>
        </div>
        <div className={styles.sheetHeading}>
          <h2 className={styles.sheetTitle}>Setting up Cash Client at {sheet.creditUnionName}</h2>
          <p className={styles.sheetLead}>Use this code once on each staff phone or computer.</p>
        </div>
        <p className={styles.code}>{sheet.setupCode}</p>
        <ol className={styles.steps}>
          <li>Install Cash Client on the phone or computer.</li>
          <li>Open it. It asks for a setup code.</li>
          <li>Type the code above, then sign in with your staff ID.</li>
        </ol>
        <p className={styles.sheetFoot}>
          Keep this code private. If it’s lost or shared by mistake, ask Bynex Labs for a new one.
        </p>
      </article>
    </div>
  )
}

function headline(sheet: SetupCodeSheetState): string {
  return sheet.reason === 'serverSetUp'
    ? `${sheet.creditUnionName}’s server is set up`
    : `New setup code for ${sheet.creditUnionName}`
}

function explanation(sheet: SetupCodeSheetState): string {
  const staffId = sheet.staffId === null ? '' : ` (staff ID ${sheet.staffId})`
  const sms = sheet.setupCodeSmsSent
    ? ` ${sheet.administratorName}${staffId} also got it by SMS on ${sheet.administratorPhone}.`
    : ''
  const opening = sheet.reason === 'serverSetUp' ? 'It’s now active.' : 'The old code no longer works.'
  return `${opening} Hand this sheet to the credit union, or copy the code. It won’t be shown here again.${sms}`
}
