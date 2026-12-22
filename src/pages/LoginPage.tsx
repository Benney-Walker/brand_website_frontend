import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { LoginBrandPanel } from '../components/LoginBrandPanel'
import { LoginForm } from '../components/LoginForm'
import { SessionRestoring } from '../components/SessionRestoring'
import { readRedirectTarget } from '../routes/readRedirectTarget'
import styles from './LoginPage.module.css'

// Login C ("Brand panel with a console glimpse"), chosen by Ben on 2026-12-22.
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
      <LoginBrandPanel />
      <main className={styles.formSide}>
        <div className={styles.formSlot}>
          <LoginForm />
          <p className={styles.help}>Need access? Ask a Bynex Labs administrator.</p>
        </div>
      </main>
    </div>
  )
}
