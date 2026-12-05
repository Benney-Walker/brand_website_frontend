import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { STATUS_LABELS } from '../creditUnions/describeCreditUnionStatus'
import { LOAD_ERROR_MESSAGES } from '../creditUnions/loadErrorMessage'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'

const CREDIT_UNIONS_PATH = '/api/v1/admin/credit-unions'

const CREDIT_UNIONS = [
  makeCreditUnion(),
  makeCreditUnion({
    id: 'cu-takoradi',
    name: 'Takoradi Teachers CU',
    firstAdministratorProvisioned: false,
    contactName: null,
    contactPhone: null,
    contactEmail: null,
  }),
  makeCreditUnion({ id: 'cu-bogoso', name: 'Bogoso Miners CU', status: 'INACTIVE', contactName: 'Yaw Asante' }),
]

describe('credit unions page', () => {
  it('lists credit unions with their contact and status', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: CREDIT_UNIONS }])
    renderAppAt('/credit-unions')

    const tarkwaRow = (await screen.findByText('Tarkwa Credit Union')).closest('tr') as HTMLElement

    expect(screen.getByText('3 registered')).toBeInTheDocument()
    expect(within(tarkwaRow).getByText('Ama Serwaa Mensah')).toBeInTheDocument()
    expect(within(tarkwaRow).getByText(STATUS_LABELS.active)).toBeInTheDocument()
    expect(within(tarkwaRow).getByText('5 Dec 2026')).toBeInTheDocument()
    expect(screen.getByText(STATUS_LABELS.awaitingAdministrator)).toBeInTheDocument()
    expect(screen.getByText(STATUS_LABELS.inactive)).toBeInTheDocument()
    expect(screen.getByText('No contact yet')).toBeInTheDocument()
  })

  it('filters the table as the admin types', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: CREDIT_UNIONS }])
    const user = userEvent.setup()
    renderAppAt('/credit-unions')

    await user.type(await screen.findByLabelText('Search credit unions'), 'bogoso')

    expect(screen.getByText('Bogoso Miners CU')).toBeInTheDocument()
    expect(screen.queryByText('Tarkwa Credit Union')).not.toBeInTheDocument()
    await user.clear(screen.getByLabelText('Search credit unions'))
    await user.type(screen.getByLabelText('Search credit unions'), 'nothing like this')
    expect(screen.getByText('No credit unions match "nothing like this".')).toBeInTheDocument()
  })

  it('invites the admin to register the first credit union', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: CREDIT_UNIONS_PATH, status: 200, body: [] }])
    renderAppAt('/credit-unions')

    expect(await screen.findByRole('heading', { name: 'Register your first credit union' })).toBeInTheDocument()
  })

  it('offers a retry when loading fails', async () => {
    seedStaffSession()
    let calls = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        calls += 1
        return calls === 1
          ? new Response(JSON.stringify({ message: 'boom' }), { status: 500 })
          : new Response(JSON.stringify(CREDIT_UNIONS), { status: 200 })
      }),
    )
    const user = userEvent.setup()
    renderAppAt('/credit-unions')

    expect(await screen.findByRole('alert')).toHaveTextContent(LOAD_ERROR_MESSAGES.serverProblem)
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByText('Tarkwa Credit Union')).toBeInTheDocument()
  })
})
