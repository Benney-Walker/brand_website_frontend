import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { LOGIN_MESSAGES } from './auth/loginErrorMessage'
import { LOGIN_FORM_MESSAGES } from './components/validateLoginForm'
import { mockApiRoutes } from './test/mockApiRoutes'
import { renderAppAt } from './test/renderAppAt'
import { seedStaffSession } from './test/seedStaffSession'
import { STAFF_EMAIL, staffTokens } from './test/staffTokens'

const LOGIN_PATH = '/api/v1/auth/login'
const CREDIT_UNIONS_PATH = '/api/v1/admin/credit-unions'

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
      expect.objectContaining({ body: JSON.stringify({ email: STAFF_EMAIL, password: 'correct horse' }) }),
    )
  })

  it('shows a clear message for a wrong password', async () => {
    mockApiRoutes([{ method: 'POST', path: LOGIN_PATH, status: 401, body: { status: 401, message: 'Invalid email or password' } }])
    renderAppAt('/login')

    await submitCredentials(STAFF_EMAIL, 'wrong')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_MESSAGES.wrongCredentials)
  })

  it('refuses a client account and stores nothing', async () => {
    mockApiRoutes([{ method: 'POST', path: LOGIN_PATH, status: 200, body: staffTokens(['ROLE_CLIENT']) }])
    renderAppAt('/login')

    await submitCredentials(STAFF_EMAIL, 'correct horse')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_MESSAGES.notStaff)
    expect(window.sessionStorage.length).toBe(0)
  })

  it('checks the fields before calling the server', async () => {
    const fetchMock = mockApiRoutes([])
    const user = userEvent.setup()
    renderAppAt('/login')

    await user.click(await screen.findByRole('button', { name: 'Sign in' }))

    expect(screen.getByText(LOGIN_FORM_MESSAGES.emailMissing)).toBeInTheDocument()
    expect(screen.getByText(LOGIN_FORM_MESSAGES.passwordMissing)).toBeInTheDocument()
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('keeps a staff member signed in across a reload and signs them out on request', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] }])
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
