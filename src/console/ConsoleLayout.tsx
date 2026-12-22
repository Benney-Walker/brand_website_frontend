import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/BrandLogo'
import { ROUTE_PATHS } from '../routes/routePaths'
import styles from './ConsoleLayout.module.css'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink

// Top bar from Credit unions C ("Top bar and cards"), chosen by Ben on 2026-12-22.
export function ConsoleLayout() {
  const { session, signOut } = useAuth()

  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div className={styles.brandAndNav}>
          <BrandLogo tone="light" />
          <nav className={styles.nav} aria-label="Console">
            <NavLink to={ROUTE_PATHS.creditUnions} className={navLinkClass}>
              Credit unions
            </NavLink>
          </nav>
        </div>
        <div className={styles.account}>
          <span className={styles.email}>{session?.email}</span>
          <button type="button" className={styles.signOutButton} onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
