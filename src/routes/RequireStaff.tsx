import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { SessionRestoring } from '../components/SessionRestoring'
import type { RedirectState } from './RedirectState'
import type { RequireStaffProps } from './RequireStaffProps'
import { ROUTE_PATHS } from './routePaths'

// Hides staff pages from signed-out visitors. This is for navigation only:
// the backend refuses /admin calls without an ADMIN token whatever the browser shows.
export function RequireStaff({ children }: RequireStaffProps) {
  const { session, isRestoring } = useAuth()
  const location = useLocation()

  if (isRestoring) {
    return <SessionRestoring />
  }
  if (session === null) {
    const redirectState: RedirectState = { from: `${location.pathname}${location.search}` }
    return <Navigate to={ROUTE_PATHS.login} replace state={redirectState} />
  }
  return children
}
