import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { API_PATHS } from '../test/apiPaths'
import { makeProvisioningJob } from '../test/makeProvisioningJob'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'
import { SETUP_CODE, serverSetUpResult } from '../test/serverSetUpResult'

const WAITING = makeProvisioningJob()
const FAILED = makeProvisioningJob({
  id: 'job-prestea',
  creditUnionId: 'cu-prestea',
  unionName: 'PRESTEA TEACHERS CREDIT UNION',
  clientName: 'KWAME OWUSU',
  reason: 'The credit union backend failed with HTTP 503',
  updatedAt: '2026-12-17T16:41:00',
})
const DONE = makeProvisioningJob({ id: 'job-done', unionName: 'ASANKRANGWA CREDIT UNION', isProvisioned: true })

describe('server setups page', () => {
  it('lists only the credit unions still waiting, with their last try', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [FAILED, WAITING, DONE] }])
    renderAppAt('/server-setups')

    const waitingRow = (await screen.findByRole('rowheader', { name: 'BOGOSO TRADERS CREDIT UNION' })).closest('tr') as HTMLElement
    const failedRow = screen.getByRole('rowheader', { name: 'PRESTEA TEACHERS CREDIT UNION' }).closest('tr') as HTMLElement

    expect(within(waitingRow).getByText('Not tried yet')).toBeInTheDocument()
    expect(within(waitingRow).getByRole('button', { name: 'Set up server: BOGOSO TRADERS CREDIT UNION' })).toBeInTheDocument()
    expect(within(failedRow).getByText('Didn’t work')).toBeInTheDocument()
    expect(within(failedRow).getByText(/Server said: The credit union backend failed with HTTP 503/)).toBeInTheDocument()
    expect(within(failedRow).getByRole('button', { name: 'Try again: PRESTEA TEACHERS CREDIT UNION' })).toBeInTheDocument()
    expect(screen.queryByText('ASANKRANGWA CREDIT UNION')).not.toBeInTheDocument()
  })

  it('sets up a server and shows the handover sheet; Done goes to the credit union', async () => {
    seedStaffSession()
    mockApiRoutes([
      { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [WAITING] },
      { method: 'POST', path: API_PATHS.attempts(WAITING.id), status: 200, body: serverSetUpResult() },
      { method: 'GET', path: API_PATHS.creditUnion('cu-tarkwa'), status: 200, body: serverSetUpResult().creditUnion },
      { method: 'GET', path: API_PATHS.devices('cu-tarkwa'), status: 200, body: [] },
    ])
    const user = userEvent.setup()
    renderAppAt('/server-setups')

    await user.click(await screen.findByRole('button', { name: 'Set up server: BOGOSO TRADERS CREDIT UNION' }))

    expect(await screen.findByText(SETUP_CODE)).toBeInTheDocument()
    expect(screen.getByText(/also got it by SMS on 0241234567/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Confirm you\'ve saved the setup code first')
    await user.click(screen.getByLabelText('I\'ve saved the setup code'))
    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION', level: 1 })).toBeInTheDocument()
  })

  it('warns when the code could not be texted', async () => {
    seedStaffSession()
    mockApiRoutes([
      { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [WAITING] },
      {
        method: 'POST',
        path: API_PATHS.attempts(WAITING.id),
        status: 200,
        body: serverSetUpResult({ setupCodeSmsSent: false }),
      },
    ])
    const user = userEvent.setup()
    renderAppAt('/server-setups')

    await user.click(await screen.findByRole('button', { name: 'Set up server: BOGOSO TRADERS CREDIT UNION' }))

    expect(await screen.findByText('The SMS couldn’t be sent.')).toBeInTheDocument()
  })

  it('says when nothing is waiting', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [DONE] }])
    renderAppAt('/server-setups')

    expect(await screen.findByText(/No credit unions are waiting/)).toBeInTheDocument()
  })

  it('explains that a code can’t be shown again after a reload', async () => {
    seedStaffSession()
    mockApiRoutes([{ method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [] }])
    renderAppAt('/setup-code')

    expect(await screen.findByRole('heading', { name: 'This setup code can’t be shown again' })).toBeInTheDocument()
  })
})
