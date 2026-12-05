import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { REGISTRATION_MESSAGES } from '../creditUnions/registration/mapRegistrationError'
import { STILL_NOT_UPDATED_MESSAGE } from '../creditUnions/useStatusSyncRetry'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { makeDevice } from '../test/makeDevice'
import { mockApiRoutes } from '../test/mockApiRoutes'
import type { MockRoute } from '../test/MockRoute'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'

const LIST_PATH = '/api/v1/admin/credit-unions'
const ONE_PATH = '/api/v1/admin/credit-unions/cu-tarkwa'
const DEVICES_PATH = '/api/v1/admin/credit-unions/cu-tarkwa/devices'
const DETAILS_URL = '/credit-unions/cu-tarkwa'
const TARKWA = makeCreditUnion()
const DEVICES = [
  makeDevice(),
  makeDevice({ id: 'dev-2', deviceId: 'DESKTOP-7Q2K', platform: 'WINDOWS' }),
  makeDevice({
    id: 'dev-3',
    deviceId: 'f00d77ab12345631c2',
    status: 'RELEASED',
    releasedAt: '2026-12-03T09:00:00Z',
    releasedBy: 'kofi@bynexlabs.com',
  }),
]

function openDetails(extraRoutes: MockRoute[] = [], url = DETAILS_URL, creditUnion = TARKWA) {
  seedStaffSession()
  const fetchMock = mockApiRoutes([
    ...extraRoutes,
    { method: 'GET', path: LIST_PATH, status: 200, body: [creditUnion] },
    { method: 'GET', path: ONE_PATH, status: 200, body: creditUnion },
    { method: 'GET', path: DEVICES_PATH, status: 200, body: DEVICES },
  ])
  renderAppAt(url)
  return fetchMock
}

describe('credit union details', () => {
  it('opens from the table and shows the overview', async () => {
    openDetails([], '/credit-unions')
    const user = userEvent.setup()

    await user.click(await screen.findByRole('link', { name: 'Tarkwa Credit Union' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Tarkwa Credit Union' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText('900001')).toBeInTheDocument()
    expect(await screen.findByRole('tab', { name: 'Devices (3)' })).toBeInTheDocument()
  })

  it('moves between tabs with the arrow keys', async () => {
    openDetails()
    const user = userEvent.setup()

    await user.click(await screen.findByRole('tab', { name: 'Overview' }))
    await user.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: /Devices/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: /Devices/ })).toHaveFocus()
    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Setup code' })).toHaveAttribute('aria-selected', 'true')
  })

  it('lists devices and releases one after confirming', async () => {
    const fetchMock = openDetails(
      [
        {
          method: 'POST',
          path: '/api/v1/admin/devices/dev-1/release',
          status: 200,
          body: makeDevice({ status: 'RELEASED', releasedAt: '2026-12-05T13:00:00Z', releasedBy: 'kofi@bynexlabs.com' }),
        },
      ],
      `${DETAILS_URL}?tab=devices`,
    )
    const user = userEvent.setup()

    expect(await screen.findByText('Active 2')).toBeInTheDocument()
    expect(screen.getByText('Released 1')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Release Android device a1b2c3d4…abcd' }))

    const dialog = screen.getByRole('dialog', { name: 'Release this device?' })
    await user.click(within(dialog).getByRole('button', { name: 'Release device' }))

    expect(await screen.findByText(/Device released/)).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText('Active 1')).toBeInTheDocument()
    expect(fetchMock.mock.calls.some((call) => String(call[0]).endsWith('/devices/dev-1/release'))).toBe(true)
  })

  it('cancels a release without calling the server', async () => {
    const fetchMock = openDetails([], `${DETAILS_URL}?tab=devices`)
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: /Release Windows device/ }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fetchMock.mock.calls.some((call) => String(call[0]).includes('/release'))).toBe(false)
  })

  it('edits the name and address', async () => {
    openDetails([
      {
        method: 'PUT',
        path: '/api/v1/admin/credit-unions/cu-tarkwa',
        status: 200,
        body: makeCreditUnion({ name: 'Tarkwa Mining Credit Union' }),
      },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit credit union' })
    const nameField = within(dialog).getByLabelText('Credit union name')
    await user.clear(nameField)
    await user.type(nameField, 'Tarkwa Mining Credit Union')
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Tarkwa Mining Credit Union' })).toBeInTheDocument()
    expect(screen.getByText('Changes saved.')).toBeInTheDocument()
  })

  it('shows a taken server address on its field', async () => {
    openDetails([
      { method: 'PUT', path: '/api/v1/admin/credit-unions/cu-tarkwa', status: 409, body: { code: 'BACKEND_URL_TAKEN' } },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Edit' }))
    const dialog = screen.getByRole('dialog', { name: 'Edit credit union' })
    await user.click(within(dialog).getByRole('button', { name: 'Save changes' }))

    expect(await within(dialog).findByText(REGISTRATION_MESSAGES.urlTaken)).toBeInTheDocument()
  })

  it('rotates the setup code and shows the new one once', async () => {
    openDetails(
      [
        {
          method: 'POST',
          path: '/api/v1/admin/credit-unions/cu-tarkwa/setup-code/rotate',
          status: 200,
          body: { creditUnion: TARKWA, setupCode: 'NEW1-CODE-HERE' },
        },
      ],
      `${DETAILS_URL}?tab=setup-code`,
    )
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Rotate setup code' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Issue new code' }))

    const codeDialog = await screen.findByRole('dialog', { name: 'New setup code' })
    expect(within(codeDialog).getByText('NEW1-CODE-HERE')).toBeInTheDocument()
    await user.click(within(codeDialog).getByRole('button', { name: 'Done' }))
    expect(within(codeDialog).getByRole('alert')).toHaveTextContent("Confirm you've saved the setup code first")
    await user.click(within(codeDialog).getByLabelText("I've saved the setup code"))
    await user.click(within(codeDialog).getByRole('button', { name: 'Done' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByText(/New setup code issued/)).toBeInTheDocument()
  })

  it('says when the credit union does not exist', async () => {
    openDetails([], '/credit-unions/unknown-id')

    expect(await screen.findByRole('heading', { name: 'Credit union not found' })).toBeInTheDocument()
  })

  it('deactivates with a reason and shows the banner', async () => {
    const deactivated = makeCreditUnion({
      status: 'INACTIVE',
      deactivatedAt: '2026-12-05T14:00:00Z',
      deactivatedBy: 'kofi@bynexlabs.com',
      deactivationReason: 'Unpaid invoice',
    })
    const fetchMock = openDetails([{ method: 'POST', path: `${ONE_PATH}/deactivate`, status: 200, body: deactivated }])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Deactivate' }))
    const dialog = screen.getByRole('dialog', { name: 'Deactivate Tarkwa Credit Union?' })
    await user.type(within(dialog).getByLabelText('Reason', { exact: false }), '  Unpaid invoice ')
    await user.click(within(dialog).getByRole('button', { name: 'Deactivate' }))

    expect(await screen.findByText('Deactivated on 5 Dec 2026 by kofi@bynexlabs.com')).toBeInTheDocument()
    expect(screen.getByText('Reason: Unpaid invoice')).toBeInTheDocument()
    expect(screen.getByText('Tarkwa Credit Union deactivated.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Deactivate' })).not.toBeInTheDocument()
    const call = fetchMock.mock.calls.find((candidate) => String(candidate[0]).endsWith('/deactivate'))
    expect(JSON.parse(((call as unknown[])[1] as RequestInit).body as string)).toEqual({ reason: 'Unpaid invoice' })
  })

  it('sends no reason when it is left empty', async () => {
    const fetchMock = openDetails([
      { method: 'POST', path: `${ONE_PATH}/deactivate`, status: 200, body: makeCreditUnion({ status: 'INACTIVE' }) },
    ])
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Deactivate' }))
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Deactivate' }))

    expect(await screen.findByText('No reason was given.')).toBeInTheDocument()
    const call = fetchMock.mock.calls.find((candidate) => String(candidate[0]).endsWith('/deactivate'))
    expect(JSON.parse(((call as unknown[])[1] as RequestInit).body as string)).toEqual({})
  })

  it('warns when the credit union server was not updated, and retries', async () => {
    const notSynced = makeCreditUnion({
      status: 'INACTIVE',
      backendStatusSynced: false,
      backendStatusSyncError: "The credit union's server doesn't support status updates yet",
    })
    let retries = 0
    const synced = makeCreditUnion({ status: 'INACTIVE' })
    openDetails(
      [
        {
          method: 'POST',
          path: `${ONE_PATH}/deactivate`,
          status: 200,
          get body() {
            retries += 1
            return retries === 1 ? notSynced : synced
          },
        },
      ],
      DETAILS_URL,
      notSynced,
    )
    const user = userEvent.setup()

    expect(await screen.findByText('Tarkwa Credit Union’s own server hasn’t been updated.')).toBeInTheDocument()
    expect(screen.getByText(/It isn’t blocking its staff yet/)).toBeInTheDocument()
    expect(screen.getByText(/doesn't support status updates yet/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText(STILL_NOT_UPDATED_MESSAGE)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(await screen.findByText('Up to date')).toBeInTheDocument()
    expect(screen.queryByText('Tarkwa Credit Union’s own server hasn’t been updated.')).not.toBeInTheDocument()
  })

  it('activates a deactivated credit union', async () => {
    const deactivated = makeCreditUnion({ status: 'INACTIVE', deactivatedAt: '2026-12-05T14:00:00Z' })
    openDetails([{ method: 'POST', path: `${ONE_PATH}/activate`, status: 200, body: TARKWA }], DETAILS_URL, deactivated)
    const user = userEvent.setup()

    await user.click(await screen.findByRole('button', { name: 'Activate' }))
    await user.click(within(screen.getByRole('dialog', { name: 'Activate Tarkwa Credit Union?' })).getByRole('button', { name: 'Activate' }))

    expect(await screen.findByText('Tarkwa Credit Union activated.')).toBeInTheDocument()
    expect(screen.queryByText(/Deactivated on/)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Deactivate' })).toBeInTheDocument()
  })

  it('hides administrator setup while deactivated', async () => {
    openDetails([], DETAILS_URL, makeCreditUnion({ status: 'INACTIVE', firstAdministratorProvisioned: false }))

    expect(await screen.findByText(/Activate it first, then set one up/)).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Set up administrator' })).not.toBeInTheDocument()
  })
})
