import { fireEvent, screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { REGISTRATION_MESSAGES } from '../creditUnions/registration/mapRegistrationError'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'

const CREDIT_UNIONS_PATH = '/api/v1/admin/credit-unions'
const SETUP_CODE = 'K7MQ-3XWP-9HDA'

const REGISTRATION_RESPONSE = {
  creditUnion: makeCreditUnion(),
  setupCode: SETUP_CODE,
  staffId: '900001',
  mainBranchId: 'branch-1',
  administratorAlreadyExisted: false,
}

async function fillCreditUnionStep(user: UserEvent) {
  await user.type(await screen.findByLabelText('Credit union name'), 'Tarkwa Credit Union')
  await user.type(screen.getByLabelText('Server address', { exact: false }), 'https://api.tarkwacu.com')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
}

async function fillAdministratorStep(user: UserEvent) {
  await user.type(await screen.findByLabelText('First name'), 'Ama')
  await user.type(screen.getByLabelText('Middle name', { exact: false }), 'Serwaa')
  await user.type(screen.getByLabelText('Last name'), 'Mensah')
  // jsdom has no date picker, so the value is set directly.
  fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1985-06-14' } })
  await user.type(screen.getByLabelText('Phone number', { exact: false }), '024 123 4567')
  await user.type(screen.getByLabelText('Email', { exact: false }), 'ama.mensah@example.com')
  await user.type(screen.getByLabelText('Residential address'), 'Tarkwa')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
}

async function fillMainBranchStep(user: UserEvent) {
  await user.type(await screen.findByLabelText('Branch name'), 'Tarkwa')
  await user.type(screen.getByLabelText('Location', { exact: false }), 'Tarkwa, Western Region')
  await user.click(screen.getByRole('button', { name: 'Continue' }))
}

describe('register credit union', () => {
  it('stops on a step until its fields are valid', async () => {
    seedStaffSession()
    mockApiRoutes([])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await user.click(await screen.findByRole('button', { name: 'Continue' }))

    expect(screen.getByText('Enter the credit union’s name.')).toBeInTheDocument()
    expect(screen.getByLabelText('Credit union name')).toHaveFocus()
    expect(screen.getByRole('heading', { name: 'Credit union' })).toBeInTheDocument()
  })

  it('walks through every step, registers, and shows the setup code once', async () => {
    seedStaffSession()
    const fetchMock = mockApiRoutes([
      { method: 'POST', path: CREDIT_UNIONS_PATH, status: 201, body: REGISTRATION_RESPONSE },
      { method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [makeCreditUnion()] },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await fillMainBranchStep(user)

    expect(await screen.findByRole('heading', { name: 'Review' })).toBeInTheDocument()
    expect(screen.getByText('Ama Serwaa Mensah')).toBeInTheDocument()
    expect(screen.getByText('14 Jun 1985')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByRole('heading', { name: 'Tarkwa Credit Union is registered' })).toBeInTheDocument()
    expect(screen.getByText(SETUP_CODE)).toBeInTheDocument()
    const postCall = fetchMock.mock.calls.find((call) => (call[1] as RequestInit).method === 'POST')
    expect(postCall).toBeDefined()
    const postInit = (postCall as unknown[])[1] as RequestInit
    expect(JSON.parse(postInit.body as string)).toEqual({
      creditUnion: { name: 'Tarkwa Credit Union', backendBaseUrl: 'https://api.tarkwacu.com' },
      administrator: {
        firstName: 'Ama',
        middleName: 'Serwaa',
        lastName: 'Mensah',
        dateOfBirth: '1985-06-14',
        phoneNumber: '0241234567',
        email: 'ama.mensah@example.com',
        residentialAddress: 'Tarkwa',
      },
      mainBranch: { name: 'Tarkwa', location: 'Tarkwa, Western Region' },
    })

    await user.click(screen.getByRole('button', { name: 'Copy code' }))
    expect(await navigator.clipboard.readText()).toBe(SETUP_CODE)
    expect(screen.getByRole('button', { name: 'Copied' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Go to credit unions' }))
    expect(screen.getByRole('alert')).toHaveTextContent("Confirm you've saved the setup code first")
    await user.click(screen.getByLabelText("I've saved the setup code"))
    await user.click(screen.getByRole('button', { name: 'Go to credit unions' }))

    expect(await screen.findByRole('heading', { name: 'Credit unions' })).toBeInTheDocument()
  })

  it('sends the admin back to the step the server rejected', async () => {
    seedStaffSession()
    mockApiRoutes([
      {
        method: 'POST',
        path: CREDIT_UNIONS_PATH,
        status: 409,
        body: { status: 409, message: 'A credit union named Tarkwa Credit Union already exists', code: 'CREDIT_UNION_NAME_TAKEN' },
      },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await fillMainBranchStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByRole('heading', { name: 'Credit union' })).toBeInTheDocument()
    expect(screen.getByText(REGISTRATION_MESSAGES.nameTaken)).toBeInTheDocument()
    expect(screen.getByLabelText('Credit union name')).toHaveValue('Tarkwa Credit Union')
  })

  it('keeps the admin on Review when the credit union server is down', async () => {
    seedStaffSession()
    mockApiRoutes([
      { method: 'POST', path: CREDIT_UNIONS_PATH, status: 502, body: { code: 'CREDIT_UNION_BACKEND_UNAVAILABLE' } },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await fillMainBranchStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(REGISTRATION_MESSAGES.backendUnavailable)
    expect(screen.getByRole('heading', { name: 'Review' })).toBeInTheDocument()
  })

  it('explains when the administrator had already been set up', async () => {
    seedStaffSession()
    mockApiRoutes([
      {
        method: 'POST',
        path: CREDIT_UNIONS_PATH,
        status: 201,
        body: { ...REGISTRATION_RESPONSE, staffId: null, mainBranchId: null, administratorAlreadyExisted: true },
      },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/register')

    await fillCreditUnionStep(user)
    await fillAdministratorStep(user)
    await fillMainBranchStep(user)
    await user.click(await screen.findByRole('button', { name: 'Register credit union' }))

    expect(await screen.findByText(/administrator was already set up/)).toBeInTheDocument()
    expect(screen.getByText(SETUP_CODE)).toBeInTheDocument()
    expect(screen.queryByText(/staff ID 900001/)).not.toBeInTheDocument()
  })
})
