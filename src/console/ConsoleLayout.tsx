import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/BrandLogo'
import { ROUTE_PATHS } from '../routes/routePaths'
import styles from './ConsoleLayout.module.css'

// Layout A ("Sidebar and table"), chosen by Ben on 2026-12-05.
export function ConsoleLayout() {
  const { session, signOut } = useAuth()

  return (
    <div className={styles.shell}>
      <aside className={styles.sidebar}>
        <BrandLogo />
        <nav className={styles.nav} aria-label="Console">
          <NavLink
            to={ROUTE_PATHS.creditUnions}
            className={({ isActive }) => (isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink)}
          >
            Credit unions
          </NavLink>
        </nav>
        <div className={styles.account}>
          <span className={styles.email}>{session?.email}</span>
          <button type="button" className={styles.signOutButton} onClick={signOut}>
            Sign out
          </button>
        </div>
      </aside>
      <main className={styles.content}>
        <Outlet />
      </main>
    </div>
  )
}
