import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/BrandLogo'
import styles from './DashboardPage.module.css'

// Deliberately plain: the console's real pages are designed only after Ben picks a preview.
export function DashboardPage() {
  const { session, signOut } = useAuth()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <BrandLogo />
        <div className={styles.account}>
          <span className={styles.email}>{session?.email}</span>
          <button type="button" className={styles.signOutButton} onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className={styles.content}>
        <h1 className={styles.heading}>You're signed in</h1>
        <p className={styles.note}>The console's pages are still being designed. They'll appear here once approved.</p>
      </main>
    </div>
  )
}
