import { Navigate, Route, Routes } from 'react-router'
import { DashboardPage } from './pages/DashboardPage'
import { LoginPage } from './pages/LoginPage'
import { RequireStaff } from './routes/RequireStaff'
import { ROUTE_PATHS } from './routes/routePaths'

export function App() {
  return (
    <Routes>
      <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
      <Route
        path={ROUTE_PATHS.dashboard}
        element={
          <RequireStaff>
            <DashboardPage />
          </RequireStaff>
        }
      />
      <Route path="*" element={<Navigate to={ROUTE_PATHS.dashboard} replace />} />
    </Routes>
  )
}
