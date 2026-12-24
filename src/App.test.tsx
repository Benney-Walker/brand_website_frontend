import { render, screen } from '@testing-library/react'
import { StrictMode } from 'react'
import { MemoryRouter } from 'react-router'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { AuthProvider } from './auth/AuthProvider'
import { LOGIN_MESSAGES } from './auth/loginErrorMessage'
import { LOGIN_FORM_MESSAGES } from './components/validateLoginForm'
import { API_PATHS } from './test/apiPaths'
import { mockApiRoutes } from './test/mockApiRoutes'
import { renderAppAt } from './test/renderAppAt'
import { seedStaffSession } from './test/seedStaffSession'
import { refreshCookieIsSet } from './test/refreshCookie'
import { SIGN_OUT_MESSAGES } from './console/signOutErrorMessage'
import { STAFF_EMAIL, staffTokens } from './test/staffTokens'

const LOGIN_PATH = API_PATHS.login
const REFRESH_PATH = API_PATHS.refresh
const LOGOUT_PATH = API_PATHS.logout
const CREDIT_UNIONS_PATH = API_PATHS.creditUnions

async function submitCredentials(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('staff sign-in', () => {
  it('sends signed-out visitors to the login page', async () => {
    renderAppAt('/')

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('signs a staff member in and opens the credit unions page', async () => {
    const fetchMock = mockApiRoutes([
      { method: 'POST', path: LOGIN_PATH, status: 200, body: staffTokens() },
      { method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] },
    ])
    renderAppAt('/login')

    await submitCredentials(` ${STAFF_EMAIL} `, 'correct horse')

    expect(await screen.findByRole('heading', { name: 'Credit unions' })).toBeInTheDocument()
    expect(screen.getByText(STAFF_EMAIL)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/auth/login',
      expect.objectContaining({
        body: JSON.stringify({ email: STAFF_EMAIL, password: 'correct horse' }),
        credentials: 'include',
      }),
    )
  })

  it('shows a clear message for a wrong password', async () => {
    mockApiRoutes([
      {
        method: 'POST',
        path: LOGIN_PATH,
        status: 401,
        body: { status: 401, message: 'Invalid email or password', code: 'INVALID_CREDENTIALS' },
      },
    ])
    renderAppAt('/login')

    await submitCredentials(STAFF_EMAIL, 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_MESSAGES.wrongCredentials)
  })

  it('checks the fields before calling the server', async () => {
    const fetchMock = mockApiRoutes([])
    const user = userEvent.setup()
    renderAppAt('/login')

    await user.click(await screen.findByRole('button', { name: 'Sign in' }))

    expect(screen.getByText(LOGIN_FORM_MESSAGES.emailMissing)).toBeInTheDocument()
    expect(screen.getByText(LOGIN_FORM_MESSAGES.passwordMissing)).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith(LOGIN_PATH))).toHaveLength(0)
  })

  it('signs a staff member back in after a reload with the refresh cookie, with no body', async () => {
    seedStaffSession()
    const fetchMock = mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] }])
    renderAppAt('/')

    expect(await screen.findByRole('heading', { name: 'Credit unions' })).toBeInTheDocument()
    expect(screen.getByText(STAFF_EMAIL)).toBeInTheDocument()
    const refreshCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith(REFRESH_PATH))
    expect(refreshCall?.[1]).toEqual(expect.objectContaining({ method: 'POST', credentials: 'include', body: undefined }))
  })

  it('refreshes only once on load, even when React runs the start-up twice', async () => {
    seedStaffSession()
    const fetchMock = mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] }])
    // Development builds use StrictMode, which runs every effect twice on mount.
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/']}>
          <AuthProvider>
            <App />
          </AuthProvider>
        </MemoryRouter>
      </StrictMode>,
    )

    await screen.findByRole('heading', { name: 'Credit unions' })

    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith(REFRESH_PATH))).toHaveLength(1)
  })

  it('signs out on the backend before leaving the console', async () => {
    seedStaffSession()
    const fetchMock = mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] }])
    const user = userEvent.setup()
    renderAppAt('/')

    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeInTheDocument()
    const logoutCall = fetchMock.mock.calls.find(([url]) => String(url).endsWith(LOGOUT_PATH))
    expect(logoutCall?.[1]).toEqual(expect.objectContaining({ method: 'POST', credentials: 'include' }))
    expect(refreshCookieIsSet()).toBe(false)
  })

  it('keeps the staff member signed in and says so when sign-out fails', async () => {
    seedStaffSession()
    mockApiRoutes([
      { method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] },
      { method: 'POST', path: LOGOUT_PATH, status: 500, body: { status: 500, message: 'Unexpected error', code: 'INTERNAL_ERROR' } },
    ])
    const user = userEvent.setup()
    renderAppAt('/')

    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(SIGN_OUT_MESSAGES.unknown)
    expect(screen.getByRole('heading', { name: 'Credit unions' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeEnabled()
  })

  it('lets the user show and hide the password', async () => {
    const user = userEvent.setup()
    renderAppAt('/login')

    await user.click(await screen.findByRole('button', { name: 'Show password' }))

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text')
    await user.click(screen.getByRole('button', { name: 'Hide password' }))
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password')
  })
})
