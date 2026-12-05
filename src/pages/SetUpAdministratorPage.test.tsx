import { fireEvent, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'

const WITHOUT_ADMINISTRATOR = makeCreditUnion({
  firstAdministratorProvisioned: false,
  firstAdministratorProvisionedAt: null,
  firstAdministratorStaffId: null,
  mainBranchId: null,
  contactName: null,
  contactPhone: null,
  contactEmail: null,
})

describe('set up administrator', () => {
  it('sets up an administrator for an older credit union', async () => {
    seedStaffSession()
    const fetchMock = mockApiRoutes([
      { method: 'GET', path: '/api/v1/admin/credit-unions/cu-tarkwa', status: 200, body: WITHOUT_ADMINISTRATOR },
      { method: 'GET', path: '/api/v1/admin/credit-unions/cu-tarkwa/devices', status: 200, body: [] },
      {
        method: 'POST',
        path: '/api/v1/admin/credit-unions/cu-tarkwa/first-administrator',
        status: 201,
        body: { creditUnion: makeCreditUnion(), staffId: '900002', mainBranchId: 'b1', administratorAlreadyExisted: false },
      },
    ])
    const user = userEvent.setup()
    renderAppAt('/credit-unions/cu-tarkwa')

    await user.click(await screen.findByRole('link', { name: 'Set up administrator' }))
    expect(await screen.findByRole('heading', { name: 'Set up an administrator for Tarkwa Credit Union' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('First name'), 'Esi')
    await user.type(screen.getByLabelText('Last name'), 'Owusu')
    fireEvent.change(screen.getByLabelText('Date of birth'), { target: { value: '1990-02-01' } })
    await user.type(screen.getByLabelText('Phone number', { exact: false }), '0551122334')
    await user.type(screen.getByLabelText('Email', { exact: false }), 'esi@example.com')
    await user.type(screen.getByLabelText('Residential address'), 'Takoradi')
    await user.click(screen.getByRole('button', { name: 'Continue' }))
    await user.type(await screen.findByLabelText('Branch name'), 'Tarkwa')
    await user.type(screen.getByLabelText('Location', { exact: false }), 'Tarkwa, Western Region')
    await user.click(screen.getByRole('button', { name: 'Continue' }))

    expect(screen.queryByRole('heading', { name: 'Credit union', level: 3 })).not.toBeInTheDocument()
    await user.click(await screen.findByRole('button', { name: 'Set up administrator' }))

    expect(await screen.findByText(/Esi Owusu is now its administrator/)).toBeInTheDocument()
    const postCall = fetchMock.mock.calls.find((call) => String(call[0]).endsWith('/first-administrator'))
    expect(postCall).toBeDefined()
    const body = JSON.parse(((postCall as unknown[])[1] as RequestInit).body as string)
    expect(body).toEqual({
      administrator: {
        firstName: 'Esi',
        lastName: 'Owusu',
        dateOfBirth: '1990-02-01',
        phoneNumber: '0551122334',
        email: 'esi@example.com',
        residentialAddress: 'Takoradi',
      },
      mainBranch: { name: 'Tarkwa', location: 'Tarkwa, Western Region' },
    })
  })

  it('does not offer the form when an administrator already exists', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: '/api/v1/admin/credit-unions/cu-tarkwa', status: 200, body: makeCreditUnion() }])
    renderAppAt('/credit-unions/cu-tarkwa/administrator')

    expect(await screen.findByRole('heading', { name: 'Tarkwa Credit Union already has an administrator' })).toBeInTheDocument()
  })

  it('refuses to set up an administrator for a deactivated credit union', async () => {
    seedStaffSession()
    mockApiRoutes([
      {
        method: 'GET',
        path: '/api/v1/admin/credit-unions/cu-tarkwa',
        status: 200,
        body: { ...WITHOUT_ADMINISTRATOR, status: 'INACTIVE' },
      },
    ])
    renderAppAt('/credit-unions/cu-tarkwa/administrator')

    expect(await screen.findByRole('heading', { name: 'Tarkwa Credit Union is deactivated' })).toBeInTheDocument()
  })
})
