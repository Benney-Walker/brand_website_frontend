import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import type { CreditUnion } from './CreditUnion'
import type { DeactivateCreditUnionRequest } from './DeactivateCreditUnionRequest'
import type { CreditUnionDetails } from './registration/CreditUnionDetails'
import type { CreditUnionRegistrationRequest } from './registration/CreditUnionRegistrationRequest'
import type { CreditUnionRegistrationResponse } from './registration/CreditUnionRegistrationResponse'
import type { FirstAdministratorRequest } from './registration/FirstAdministratorRequest'
import type { FirstAdministratorResponse } from './registration/FirstAdministratorResponse'
import type { SetupCodeRotation } from './SetupCodeRotation'

const CREDIT_UNIONS_PATH = `${API_V1_PATH}/admin/credit-unions`

export async function fetchCreditUnions(authorizedRequest: AuthorizedRequest): Promise<CreditUnion[]> {
  const creditUnions = await authorizedRequest<unknown>({ method: 'GET', path: CREDIT_UNIONS_PATH })
  // Guards the table against a misconfigured server (for example the wrong VITE_API_BASE_URL).
  if (!Array.isArray(creditUnions)) {
    throw new Error('The credit union list response is not an array')
  }
  return creditUnions as CreditUnion[]
}

export function fetchCreditUnion(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({ method: 'GET', path: creditUnionPath(creditUnionId) })
}

export function registerCreditUnion(
  authorizedRequest: AuthorizedRequest,
  request: CreditUnionRegistrationRequest,
): Promise<CreditUnionRegistrationResponse> {
  return authorizedRequest<CreditUnionRegistrationResponse>({ method: 'POST', path: CREDIT_UNIONS_PATH, body: request })
}

export function updateCreditUnion(
  authorizedRequest: AuthorizedRequest,
  creditUnionId: string,
  details: CreditUnionDetails,
): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({ method: 'PUT', path: creditUnionPath(creditUnionId), body: details })
}

export function rotateSetupCode(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<SetupCodeRotation> {
  return authorizedRequest<SetupCodeRotation>({
    method: 'POST',
    path: `${creditUnionPath(creditUnionId)}/setup-code/rotate`,
  })
}

export function provisionFirstAdministrator(
  authorizedRequest: AuthorizedRequest,
  creditUnionId: string,
  request: FirstAdministratorRequest,
): Promise<FirstAdministratorResponse> {
  return authorizedRequest<FirstAdministratorResponse>({
    method: 'POST',
    path: `${creditUnionPath(creditUnionId)}/first-administrator`,
    body: request,
  })
}

// The reason is optional; leaving it out on a retry keeps the reason already recorded.
export function deactivateCreditUnion(
  authorizedRequest: AuthorizedRequest,
  creditUnionId: string,
  request: DeactivateCreditUnionRequest,
): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({
    method: 'POST',
    path: `${creditUnionPath(creditUnionId)}/deactivate`,
    body: request,
  })
}

export function activateCreditUnion(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({ method: 'POST', path: `${creditUnionPath(creditUnionId)}/activate` })
}

function creditUnionPath(creditUnionId: string): string {
  return `${CREDIT_UNIONS_PATH}/${encodeURIComponent(creditUnionId)}`
}
