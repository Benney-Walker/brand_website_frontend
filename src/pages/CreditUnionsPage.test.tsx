import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { STATUS_LABELS } from '../creditUnions/describeCreditUnionStatus'
import { API_PATHS } from '../test/apiPaths'
import { makeCreditUnion } from '../test/makeCreditUnion'
import { makeProvisioningJob } from '../test/makeProvisioningJob'
import { mockApiRoutes } from '../test/mockApiRoutes'
import { renderAppAt } from '../test/renderAppAt'
import { seedStaffSession } from '../test/seedStaffSession'
import { staffTokens } from '../test/staffTokens'

const CREDIT_UNIONS = [
  makeCreditUnion(),
  makeCreditUnion({
    id: 'cu-bogoso',
    name: 'BOGOSO TRADERS CREDIT UNION',
    clientName: 'EFUA BOATENG',
    isProvisioned: false,
    status: 'DEACTIVATED',
    provisionedAt: null,
    backendStatus: 'OFFLINE',
  }),
  makeCreditUnion({ id: 'cu-nsuta', name: 'NSUTA MINERS CREDIT UNION', status: 'DEACTIVATED', clientName: 'ABENA ASARE' }),
]

function mockList(creditUnions: unknown = CREDIT_UNIONS) {
  return mockApiRoutes([
    { method: 'GET', path: API_PATHS.creditUnions, status: 200, body: creditUnions },
    { method: 'GET', path: API_PATHS.provisioningJobs, status: 200, body: [makeProvisioningJob()] },
  ])
}

describe('credit unions page', () => {
  it('shows a card per credit union with its administrator, server and status', async () => {
    seedStaffSession()
    mockList()
    renderAppAt('/credit-unions')

    const tarkwaCard = (await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION' })).closest('a') as HTMLElement

    expect(screen.getByText('3 registered: 1 active, 1 deactivated, 1 not set up')).toBeInTheDocument()
    expect(within(tarkwaCard).getByText('AMA MENSAH')).toBeInTheDocument()
    expect(within(tarkwaCard).getByText('Up to date')).toBeInTheDocument()
    expect(within(tarkwaCard).getByText(STATUS_LABELS.active)).toBeInTheDocument()
    expect(within(tarkwaCard).getByText('5 Dec 2026')).toBeInTheDocument()
    expect(tarkwaCard).toHaveAttribute('href', '/credit-unions/cu-tarkwa')
    const bogosoCard = screen.getByRole('heading', { name: 'BOGOSO TRADERS CREDIT UNION' }).closest('a') as HTMLElement
    expect(within(bogosoCard).getAllByText('Not set up')).toHaveLength(2)
  })

  it('shows how many credit unions wait for their server in the top bar', async () => {
    seedStaffSession()
    mockList()
    renderAppAt('/credit-unions')

    expect(await screen.findByRole('link', { name: /^Server setups,\s*1\s*waiting$/ })).toBeInTheDocument()
  })

  it('filters the cards as the admin types', async () => {
    seedStaffSession()
    mockList()
    const user = userEvent.setup()
    renderAppAt('/credit-unions')

    await user.type(await screen.findByLabelText('Search credit unions'), 'efua')

    expect(screen.getByRole('heading', { name: 'BOGOSO TRADERS CREDIT UNION' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'TARKWA CREDIT UNION' })).not.toBeInTheDocument()
    await user.clear(screen.getByLabelText('Search credit unions'))
    await user.type(screen.getByLabelText('Search credit unions'), 'nothing like this')
    expect(screen.getByText('No credit unions match "nothing like this".')).toBeInTheDocument()
  })

  it('invites the admin to register the first credit union', async () => {
    seedStaffSession()
    mockList([])
    renderAppAt('/credit-unions')

    expect(await screen.findByRole('heading', { name: 'Register your first credit union' })).toBeInTheDocument()
  })

  it('offers a retry when loading fails', async () => {
    seedStaffSession()
    let listCalls = 0
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith(API_PATHS.provisioningJobs)) {
          return new Response('[]', { status: 200 })
        }
        if (String(input).endsWith(API_PATHS.refresh)) {
          return new Response(JSON.stringify(staffTokens()), { status: 200 })
        }
        listCalls += 1
        return listCalls === 1
          ? new Response(JSON.stringify({ message: 'boom' }), { status: 500 })
          : new Response(JSON.stringify(CREDIT_UNIONS), { status: 200 })
      }),
    )
    const user = userEvent.setup()
    renderAppAt('/credit-unions')

    await user.click(await screen.findByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { name: 'TARKWA CREDIT UNION' })).toBeInTheDocument()
  })
})
