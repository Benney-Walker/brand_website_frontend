import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { SetupCodeSheet } from '../components/setupCodes/SetupCodeSheet'
import { ROUTE_PATHS } from '../routes/routePaths'
import { readSetupCodeSheetState } from '../setupCodes/readSetupCodeSheetState'
import controls from '../styles/controls.module.css'
import styles from './SetupCodeSheetPage.module.css'

// Setup code C ("A handover sheet to print"), chosen by Ben on 2026-12-22.
export function SetupCodeSheetPage() {
  const location = useLocation()
  const [sheet] = useState(() => readSetupCodeSheetState(location.state))

  if (sheet === null) {
    return (
      <div className={styles.missing}>
        <h1 className={styles.title}>This setup code can’t be shown again</h1>
        <p className={styles.body}>
          Setup codes are shown once. If it wasn’t saved, make a new one from the credit union’s page: open it, then More,
          then New setup code.
        </p>
        <Link to={ROUTE_PATHS.creditUnions} className={controls.primaryButton}>
          Go to credit unions
        </Link>
      </div>
    )
  }
  return <SetupCodeSheet sheet={sheet} />
}
