import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/BrandLogo'
import { LoginForm } from '../components/LoginForm'
import { NetworkIllustration } from '../components/NetworkIllustration'
import { SessionRestoring } from '../components/SessionRestoring'
import { readRedirectTarget } from '../routes/readRedirectTarget'
import styles from './LoginPage.module.css'

// Layout C ("Network illustration"), chosen by Ben on 2026-12-05.
export function LoginPage() {
  const { session, isRestoring } = useAuth()
  const location = useLocation()

  if (isRestoring) {
    return <SessionRestoring />
  }
  if (session !== null) {
    return <Navigate to={readRedirectTarget(location.state)} replace />
  }
  return (
    <div className={styles.page}>
      <main className={styles.formSide}>
        <BrandLogo />
        <div className={styles.formSlot}>
          <LoginForm />
        </div>
        <p className={styles.help}>Need access? Ask a Bynex Labs administrator.</p>
      </main>
      <aside className={styles.illustrationSide}>
        <div className={styles.illustrationFrame}>
          <NetworkIllustration />
        </div>
        <p className={styles.tagline}>One app. Every credit union.</p>
      </aside>
    </div>
  )
}
