import { useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { BrandLogo } from '../components/BrandLogo'
import { useProvisioningJobs } from '../provisioning/useProvisioningJobs'
import { ROUTE_PATHS } from '../routes/routePaths'
import { ConsoleNoticeSlotContext } from './ConsoleNoticeSlotContext'
import { useSignOut } from './useSignOut'
import styles from './ConsoleLayout.module.css'

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  isActive ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink

// Top bar from Credit unions C ("Top bar and cards") and Setups A, chosen by Ben on 2026-12-22.
export function ConsoleLayout() {
  const { session } = useAuth()
  const { signOut, isSigningOut, errorMessage: signOutError } = useSignOut()
  const { pathname } = useLocation()
  // Reloaded on every page change, so the count follows registrations and setups.
  const { waitingJobs } = useProvisioningJobs(pathname)
  const [noticeSlot, setNoticeSlot] = useState<HTMLElement | null>(null)
  const waitingCount = waitingJobs.length

  return (
    <div className={styles.shell}>
      <header className={styles.topBar}>
        <div className={styles.brandAndNav}>
          <BrandLogo tone="light" />
          <nav className={styles.nav} aria-label="Console">
            <NavLink to={ROUTE_PATHS.creditUnions} className={navLinkClass}>
              Credit unions
            </NavLink>
            <NavLink to={ROUTE_PATHS.serverSetups} className={navLinkClass}>
              Server setups
              {waitingCount > 0 && (
                <>
                  <span className={styles.visuallyHidden}>, </span>
                  <span className={styles.countBadge}>{waitingCount}</span>
                  <span className={styles.visuallyHidden}> waiting</span>
                </>
              )}
            </NavLink>
          </nav>
        </div>
        <div className={styles.account}>
          <span className={styles.email}>{session?.email}</span>
          <button
            type="button"
            className={styles.signOutButton}
            onClick={signOut}
            disabled={isSigningOut}
            aria-busy={isSigningOut}
          >
            {isSigningOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </header>
      {signOutError !== null && (
        <p className={styles.signOutError} role="alert">
          {signOutError}
        </p>
      )}
      <div ref={setNoticeSlot} />
      <main className={styles.content}>
        <ConsoleNoticeSlotContext value={noticeSlot}>
          <Outlet />
        </ConsoleNoticeSlotContext>
      </main>
    </div>
  )
}
