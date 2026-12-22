import { useEffect, useRef } from 'react'
import { Link } from 'react-router'
import { useServerSetUp } from '../../provisioning/useServerSetUp'
import { ROUTE_PATHS } from '../../routes/routePaths'
import controls from '../../styles/controls.module.css'
import type { RegistrationSavedProps } from './RegistrationSavedProps'
import styles from './RegistrationSaved.module.css'

// After Register A ("Saved, then choose"), chosen by Ben on 2026-12-22.
export function RegistrationSaved({ job, serverAddress, administratorName }: RegistrationSavedProps) {
  const { setUp, settingUpJobId, errorMessage } = useServerSetUp()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const isSettingUp = settingUpJobId !== null

  // The form is gone, so focus moves to the news that it was saved.
  useEffect(() => {
    headingRef.current?.focus()
  }, [])

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Register a credit union</h1>
      <section className={styles.card} aria-labelledby="registration-saved-title">
        <span className={styles.tick} aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <div className={styles.text}>
          <h2 id="registration-saved-title" ref={headingRef} tabIndex={-1} className={styles.title}>
            {job.unionName} is saved
          </h2>
          <p className={styles.body}>
            Next, set up its own server at {serverAddress}. That makes {administratorName} its first administrator and
            gives you its setup code. It can take about 30 seconds.
          </p>
        </div>
        {errorMessage !== null && (
          <p className={styles.error} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          <button
            type="button"
            className={controls.primaryButton}
            onClick={() => setUp(job)}
            disabled={isSettingUp}
            aria-busy={isSettingUp}
          >
            {isSettingUp ? 'Setting up its server…' : errorMessage === null ? 'Set up server now' : 'Try again'}
          </button>
          <Link to={ROUTE_PATHS.serverSetups} className={controls.secondaryButton} aria-disabled={isSettingUp}>
            Do it later
          </Link>
        </div>
        <p className={styles.note} role="status">
          {isSettingUp
            ? 'Waiting for its server. Keep this page open.'
            : '“Do it later” takes you to Server setups, where it waits with the others.'}
        </p>
      </section>
    </div>
  )
}
