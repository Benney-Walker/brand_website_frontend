import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { App } from './App'
import { AuthProvider } from './auth/AuthProvider'
import { LOGIN_MESSAGES } from './auth/loginErrorMessage'
import { saveSession } from './auth/sessionStorageStore'
import { LOGIN_FORM_MESSAGES } from './components/validateLoginForm'
import { makeAccessToken } from './test/makeAccessToken'
import { mockFetchResponse } from './test/mockFetchResponse'

const STAFF_EMAIL = 'kofi@bynexlabs.com'
const FIFTEEN_MINUTES_SECONDS = 900
const MILLIS_PER_SECOND = 1000

function futureExpirySeconds(): number {
  return Math.floor(Date.now() / MILLIS_PER_SECOND) + FIFTEEN_MINUTES_SECONDS
}

function tokensFor(roles: string[]) {
  return {
    accessToken: makeAccessToken({ sub: STAFF_EMAIL, roles, exp: futureExpirySeconds() }),
    refreshToken: 'refresh-token',
    tokenType: 'Bearer',
    accessTokenExpiresInSeconds: FIFTEEN_MINUTES_SECONDS,
  }
}

function renderAppAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  )
}

async function submitCredentials(email: string, password: string) {
  const user = userEvent.setup()
  await user.type(await screen.findByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

describe('staff sign-in', () => {
  it('sends signed-out visitors to the login page', async () => {
    renderAppAt('/')

    expect(await screen.findByRole('heading', { name: 'Sign in to the staff console' })).toBeInTheDocument()
  })

  it('signs a staff member in and shows the console', async () => {
    const fetchMock = mockFetchResponse(200, tokensFor(['ROLE_ADMIN']))
    renderAppAt('/login')

    await submitCredentials(` ${STAFF_EMAIL} `, 'correct horse')

    expect(await screen.findByRole('heading', { name: "You're signed in" })).toBeInTheDocument()
    expect(screen.getByText(STAFF_EMAIL)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:8080/api/v1/auth/login',
      expect.objectContaining({ body: JSON.stringify({ email: STAFF_EMAIL, password: 'correct horse' }) }),
    )
  })

  it('shows a clear message for a wrong password', async () => {
    mockFetchResponse(401, { status: 401, message: 'Invalid email or password' })
    renderAppAt('/login')

    await submitCredentials(STAFF_EMAIL, 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_MESSAGES.wrongCredentials)
  })

  it('refuses a client account and stores nothing', async () => {
    mockFetchResponse(200, tokensFor(['ROLE_CLIENT']))
    renderAppAt('/login')

    await submitCredentials(STAFF_EMAIL, 'correct horse')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_MESSAGES.notStaff)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('checks the fields before calling the server', async () => {
    const fetchMock = mockFetchResponse(200, tokensFor(['ROLE_ADMIN']))
    const user = userEvent.setup()
    renderAppAt('/login')

    await user.click(await screen.findByRole('button', { name: 'Sign in' }))

    expect(screen.getByText(LOGIN_FORM_MESSAGES.emailMissing)).toBeInTheDocument()
    expect(screen.getByText(LOGIN_FORM_MESSAGES.passwordMissing)).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('keeps a staff member signed in across a reload and signs them out on request', async () => {
    saveSession({
      email: STAFF_EMAIL,
      accessToken: 'stored-access',
      refreshToken: 'stored-refresh',
      accessTokenExpiresAtMs: futureExpirySeconds() * MILLIS_PER_SECOND,
    })
    const user = userEvent.setup()
    renderAppAt('/')

    await user.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByRole('heading', { name: 'Sign in to the staff console' })).toBeInTheDocument()
    expect(window.sessionStorage.length).toBe(0)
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
