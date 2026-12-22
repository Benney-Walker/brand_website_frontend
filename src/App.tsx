import { Navigate, Route, Routes } from 'react-router'
import { ConsoleLayout } from './console/ConsoleLayout'
import { CreditUnionDetailsPage } from './pages/CreditUnionDetailsPage'
import { CreditUnionsPage } from './pages/CreditUnionsPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterCreditUnionPage } from './pages/RegisterCreditUnionPage'
import { ServerSetupsPage } from './pages/ServerSetupsPage'
import { SetupCodeSheetPage } from './pages/SetupCodeSheetPage'
import { RequireStaff } from './routes/RequireStaff'
import { ROUTE_PATHS } from './routes/routePaths'

export function App() {
  return (
    <Routes>
      <Route path={ROUTE_PATHS.login} element={<LoginPage />} />
      <Route
        element={
          <RequireStaff>
            <ConsoleLayout />
          </RequireStaff>
        }
      >
        <Route path={ROUTE_PATHS.home} element={<Navigate to={ROUTE_PATHS.creditUnions} replace />} />
        <Route path={ROUTE_PATHS.creditUnions} element={<CreditUnionsPage />} />
        <Route path={ROUTE_PATHS.registerCreditUnion} element={<RegisterCreditUnionPage />} />
        <Route path={ROUTE_PATHS.creditUnionDetails} element={<CreditUnionDetailsPage />} />
        <Route path={ROUTE_PATHS.serverSetups} element={<ServerSetupsPage />} />
        <Route path={ROUTE_PATHS.setupCodeSheet} element={<SetupCodeSheetPage />} />
      </Route>
      <Route path="*" element={<Navigate to={ROUTE_PATHS.home} replace />} />
    </Routes>
  )
}
