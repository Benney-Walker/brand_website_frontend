import { fireEvent, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { REGISTRATION_MESSAGES } from '../creditUnions/registration/mapRegistrationError'
import { API_PATHS } from '../test/apiPaths'
import { makeProvisioningJob } from '../test/makeProvisioningJob'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { requestBody } from '../test/requestBody'
import { seedStaffSession } from '../test/seedStaffSession'
import { SETUP_CODE, serverSetUpResult } from '../test/serverSetUpResult'

const SAVED_JOB = makeProvisioningJob({ id: 'job-tarkwa', creditUnionId: 'cu-tarkwa', unionName: 'TARKWA CREDIT UNION' })

async function fillCreditUnionStep(user: UserEvent) {
  await user.type(await screen.findByLabelText('Name'), 'Tarkwa Credit Union')
  await user.type(screen.getByLabelText('Server address', { exact: false }), 'https://api.tarkwacu.com')
  await user.type(
    screen.getByLabelText('Password reset website', { exact: false }),
    'https://reset.tarkwacu.com/password-reset',
  )
  await user.type(screen.getByLabelText('Main branch name'), 'Tarkwa')
  await user.type(screen.getByLabelText('Main branch location', { exact: false }), 'Tarkwa, Western Region')
  await user.click(screen.getByRole('button', { name: 'Next: Administrator' }))
}

async function fillAdministratorStep(user: UserEvent) {
  await user.type(await screen.findByLabelText('First name'), 'Ama')
  await user.type(screen.getByLabelText('Middle name', { exact: false }), 'Serwaa')
  await user.type(screen.getByLabelText('Last name'), 'Mensah')
  // jsdom has no date picker, so the value is set directly.
  fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1985-06-14' } })
  await user.selectOptions(screen.getByLabelText('Gender'), 'FEMALE')
  await user.type(screen.getByLabelText('Phone number', { exact: false }), '024 123 4567')
  await user.type(screen.getByLabelText('Email'), 'ama.mensah@example.com')
  await user.type(screen.getByLabelText('Residential address'), 'Tarkwa')
  await user.click(screen.getByRole('button', { name: 'Next: Review' }))
}

function mockRegistration(extraRoutes: Parameters<typeof mockApiRoutes>[0] = []) {
  return mockApiRoutes([
    { method: 'POST', path: API_PATHS.provisioningJobs, status: 201, body: SAVED_JOB },
    { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] },
    ...extraRoutes,
  ])
}

describe('register credit union', () => {
  it('stops on a step until its fields are valid', async () => {
    seedStaffSession()
    mockRegistration()
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await user.click(await screen.findByRole('button', { name: 'Next: Administrator' }))

    expect(screen.getByText('Enter the credit union’s name.')).toBeInTheDocument()
    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Credit union' })).toBeInTheDocument()
  })

  it('needs a gender', async () => {
    seedStaffSession()
    mockRegistration()
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await user.click(await screen.findByRole('button', { name: 'Next: Review' }))

    expect(screen.getByText('Choose Female or Male.')).toBeInTheDocument()
  })

  it('saves the credit union and offers to set up its server', async () => {
    seedStaffSession()
    const fetchMock = mockRegistration()
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    expect(await screen.findByRole('heading', { name: 'Review' })).toBeInTheDocument()
    expect(screen.getByText('14 Jun 1985, Female')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION is saved' })).toHaveFocus()
    expect(screen.getByRole('link', { name: 'Do it later' })).toHaveAttribute('href', '/server-setups')
    expect(requestBody(fetchMock, 'POST', API_PATHS.provisioningJobs)).toEqual({
      creditUnion: {
        unionName: 'Tarkwa Credit Union',
        mainBranchName: 'Tarkwa',
        backendBaseUrl: 'https://api.tarkwacu.com',
        passwordResetUrl: 'https://reset.tarkwacu.com/password-reset',
      },
      administrator: {
        firstName: 'Ama',
        middleName: 'Serwaa',
        lastName: 'Mensah',
        dateOfBirth: '1985-06-14',
        phoneNumber: '0241234567',
        email: 'ama.mensah@example.com',
        residentialAddress: 'Tarkwa',
        gender: 'FEMALE',
      },
      mainBranch: { location: 'Tarkwa, Western Region' },
    })
  })

  it('sets up the server now and opens the handover sheet with the code', async () => {
    seedStaffSession()
    mockRegistration([
      { method: 'POST', path: API_PATHS.attempts('job-tarkwa'), status: 200, body: serverSetUpResult() },
      { method: 'GET', path: API_PATHS.creditUnion('cu-tarkwa'), status: 200, body: serverSetUpResult().creditUnion },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))
    await user.click(await screen.findByRole('button', { name: 'Set up server now' }))

    expect(await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION’s server is set up' })).toBeInTheDocument()
    expect(screen.getByText(SETUP_CODE)).toBeInTheDocument()
  })

  it('explains a failed setup and keeps the credit union saved', async () => {
    seedStaffSession()
    mockRegistration([
      {
        method: 'POST',
        path: API_PATHS.attempts('job-tarkwa'),
        status: 502,
        body: { status: 502, code: 'CREDIT_UNION_BACKEND_ERROR', message: 'The credit union backend failed with HTTP 503' },
      },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))
    await user.click(await screen.findByRole('button', { name: 'Set up server now' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Server said: The credit union backend failed with HTTP 503')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('sends the admin back to the step the server rejected', async () => {
    seedStaffSession()
    mockApiRoutes([
      {
        method: 'POST',
        path: API_PATHS.provisioningJobs,
        status: 400,
        body: { status: 400, message: { 'creditUnion.backendBaseUrl': 'Backend URL must use https://' } },
      },
      { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByText('Backend URL must use https://')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Credit union' })).toBeInTheDocument()
  })

  it('sends the admin back to the email field when that email is taken', async () => {
    seedStaffSession()
    mockApiRoutes([
      {
        method: 'POST',
        path: API_PATHS.provisioningJobs,
        status: 409,
        body: { status: 409, code: 'EMAIL_ALREADY_REGISTERED', message: 'An account with email ama@example.com already exists' },
      },
      { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByText(REGISTRATION_MESSAGES.emailTaken)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Administrator' })).toBeInTheDocument()
  })
})
