import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import type { CreditUnion } from '../creditUnions/CreditUnion'
import type { Device } from '../devices/Device'
import { API_PATHS } from '../test/apiPaths'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { makeDevice } from '../test/makeDevice'
import type { MockRoute } from '../test/MockRoute'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { requestBody } from '../test/requestBody'
import { seedStaffSession } from '../test/seedStaffSession'

const ID = 'cu-tarkwa'
const DEVICES = [
  makeDevice(),
  makeDevice({ id: 'dev-2', deviceName: 'FRONTDESK-PC', platform: 'WINDOWS', deviceId: 'pc-5f2c91e0' }),
  makeDevice({ id: 'dev-3', deviceName: 'Tecno Spark 10', status: 'RELEASED', releasedAt: '2026-12-15T09:00:00' }),
]

function openDetails(creditUnion: CreditUnion = makeCreditUnion(), extraRoutes: MockRoute[] = [], devices: Device[] = DEVICES) {
  seedStaffSession()
  const fetchMock = mockApiRoutes([
    ...extraRoutes,
    { method: 'GET', path: API_PATHS.creditUnion(ID), status: 200, body: creditUnion },
    { method: 'GET', path: API_PATHS.devices(ID), status: 200, body: devices },
    { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] },
  ])
  renderAppAt(`/credit-unions/${ID}`)
  return fetchMock
}

describe('credit union details page', () => {
  it('shows the facts strip and the devices', async () => {
    openDetails()

    expect(await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Up to date')).toBeInTheDocument()
    expect(screen.getByText('TARKWA, Tarkwa, Western Region')).toBeInTheDocument()
    expect(screen.getByText('AMA MENSAH, 0241234567')).toBeInTheDocument()
    expect(await screen.findByText('2 active, 1 released')).toBeInTheDocument()
    expect(screen.getByRole('rowheader', { name: /FRONTDESK-PC/ })).toBeInTheDocument()
  })

  it('releases a device from the pop-up by its button', async () => {
    const released = makeDevice({ status: 'RELEASED', releasedAt: '2026-12-22T01:00:00' })
    const fetchMock = openDetails(makeCreditUnion(), [
      { method: 'PATCH', path: API_PATHS.deviceStatus('dev-1'), status: 200, body: released },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Release Samsung Galaxy A15' }))
    const popover = screen.getByRole('dialog', { name: 'Release Samsung Galaxy A15?' })
    expect(within(popover).getByRole('button', { name: 'Cancel' })).toHaveFocus()
    await user.click(within(popover).getByRole('button', { name: 'Release' }))

    expect(await screen.findByText(/Samsung Galaxy A15 released/)).toBeInTheDocument()
    expect(requestBody(fetchMock, 'PATCH', API_PATHS.deviceStatus('dev-1'))).toEqual({ status: 'RELEASED' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('closes the release pop-up with Escape without calling the server', async () => {
    const fetchMock = openDetails()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Release Samsung Galaxy A15' }))
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fetchMock.mock.calls.some(([, init]) => (init as RequestInit | undefined)?.method === 'PATCH')).toBe(false)
  })

  it('edits the name, main branch and server address', async () => {
    const saved = makeCreditUnion({ name: 'TARKWA MINERS CREDIT UNION' })
    const fetchMock = openDetails(makeCreditUnion(), [{ method: 'PUT', path: API_PATHS.creditUnion(ID), status: 200, body: saved }])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    const nameField = screen.getByLabelText('Name')
    await user.clear(nameField)
    await user.type(nameField, 'Tarkwa Miners Credit Union')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { name: 'TARKWA MINERS CREDIT UNION', level: 1 })).toBeInTheDocument()
    expect(screen.getByText('Changes saved.')).toBeInTheDocument()
    expect(requestBody(fetchMock, 'PUT', API_PATHS.creditUnion(ID))).toEqual({
      unionName: 'Tarkwa Miners Credit Union',
      mainBranchName: 'TARKWA',
      backendBaseUrl: 'https://api.tarkwacu.com',
    })
  })

  it('makes a new setup code from the More menu and shows it on the handover sheet', async () => {
    openDetails(makeCreditUnion(), [
      { method: 'POST', path: API_PATHS.setupCodes(ID), status: 201, body: { setupCode: 'R4TN-8ZQC-2LWE', setupCodeSmsSent: true } },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'More actions for TARKWA CREDIT UNION' }))
    await user.click(screen.getByRole('menuitem', { name: 'New setup code' }))
    await user.click(screen.getByRole('button', { name: 'Make new code' }))

    expect(await screen.findByRole('heading', { name: 'New setup code for TARKWA CREDIT UNION' })).toBeInTheDocument()
    expect(screen.getByText('R4TN-8ZQC-2LWE')).toBeInTheDocument()
  })

  it('needs a reason to deactivate, then shows the deactivated bar', async () => {
    const deactivated = makeCreditUnion({
      status: 'DEACTIVATED',
      deactivatedAt: '2026-12-20T10:30:00',
      deactivationReason: 'Subscription unpaid since November.',
    })
    const fetchMock = openDetails(makeCreditUnion(), [
      { method: 'PATCH', path: API_PATHS.status(ID), status: 200, body: deactivated },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'More actions for TARKWA CREDIT UNION' }))
    await user.click(screen.getByRole('menuitem', { name: 'Deactivate' }))
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))
    expect(screen.getByText('Enter the reason for deactivating it.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Reason'), 'Subscription unpaid since November.')
    await user.click(screen.getByRole('button', { name: 'Deactivate' }))

    expect(await screen.findByText('TARKWA CREDIT UNION deactivated.')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Deactivated' })).toHaveTextContent(
      'This credit union is deactivated since 20 Dec 2026. Reason: Subscription unpaid since November.',
    )
    expect(screen.getAllByText('Suspended')).toHaveLength(2)
    expect(requestBody(fetchMock, 'PATCH', API_PATHS.status(ID))).toEqual({
      status: 'DEACTIVATED',
      reason: 'Subscription unpaid since November.',
    })
  })

  it('activates a deactivated credit union from the bar', async () => {
    const fetchMock = openDetails(
      makeCreditUnion({ status: 'DEACTIVATED', deactivatedAt: '2026-12-20T10:30:00', deactivationReason: 'Unpaid' }),
      [{ method: 'PATCH', path: API_PATHS.status(ID), status: 200, body: makeCreditUnion() }],
    )
    const user = userEvent.setup()

    const bar = await screen.findByRole('region', { name: 'Deactivated' })
    await user.click(within(bar).getByRole('button', { name: 'Activate' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Activate' }))

    expect(await screen.findByText('TARKWA CREDIT UNION activated.')).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Deactivated' })).not.toBeInTheDocument()
    expect(requestBody(fetchMock, 'PATCH', API_PATHS.status(ID))).toEqual({ status: 'ACTIVE' })
  })

  it('offers only the server setup for a credit union that is not set up', async () => {
    openDetails(makeCreditUnion({ isProvisioned: false, status: 'DEACTIVATED', provisionedAt: null, backendStatus: 'OFFLINE' }), [], [])

    expect(await screen.findByRole('link', { name: 'Set up server' })).toHaveAttribute('href', '/server-setups')
    expect(screen.queryByRole('button', { name: /More actions/ })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Deactivated' })).not.toBeInTheDocument()
    expect(screen.getByText('Not yet')).toBeInTheDocument()
  })

  it('says when the credit union does not exist', async () => {
    seedStaffSession()
    mockApiRoutes([
      { method: 'GET', path: API_PATHS.creditUnion('cu-gone'), status: 404, body: { status: 404, code: 'RESOURCE_NOT_FOUND' } },
      { method: 'GET', path: API_PATHS.devices('cu-gone'), status: 404, body: { status: 404, code: 'RESOURCE_NOT_FOUND' } },
      { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] },
    ])
    renderAppAt('/credit-unions/cu-gone')

    expect(await screen.findByRole('heading', { name: 'Credit union not found' })).toBeInTheDocument()
  })
})
