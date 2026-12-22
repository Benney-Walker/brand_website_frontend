import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { SetupCodeSheet } from '../components/setupCodes/SetupCodeSheet'
import { ROUTE_PATHS } from '../routes/routePaths'
import { readSetupCodeSheetState } from '../setupCodes/readSetupCodeSheetState'
import controls from '../styles/controls.module.css'
import styles from './SetupCodeSheetPage.module.css'

// Setup code C ("A handover sheet to print"), chosen by Ben on 2026-12-22.
export function SetupCodeSheetPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [sheet] = useState(() => readSetupCodeSheetState(location.state))

  // Browsers keep navigation state across a reload, so it is cleared once read: the code stays
  // on screen now, but a reload or a later visit can't bring it back.
  useEffect(() => {
    if (location.state !== null) {
      navigate(ROUTE_PATHS.setupCodeSheet, { replace: true, state: null })
    }
  }, [location.state, navigate])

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
