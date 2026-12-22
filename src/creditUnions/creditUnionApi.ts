import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import type { CreditUnion } from './CreditUnion'
import type { CreditUnionStatusChange } from './CreditUnionStatusChange'
import type { NewSetupCode } from './NewSetupCode'
import type { CreditUnionDetails } from './registration/CreditUnionDetails'

const CREDIT_UNIONS_PATH = `${API_V1_PATH}/credit-unions`

export async function fetchCreditUnions(authorizedRequest: AuthorizedRequest): Promise<CreditUnion[]> {
  const creditUnions = await authorizedRequest<unknown>({ method: 'GET', path: CREDIT_UNIONS_PATH })
  // Guards the page against a misconfigured server (for example the wrong VITE_API_BASE_URL).
  if (!Array.isArray(creditUnions)) {
    throw new Error('The credit union list response is not an array')
  }
  return creditUnions as CreditUnion[]
}

export function fetchCreditUnion(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({ method: 'GET', path: creditUnionPath(creditUnionId) })
}

export function updateCreditUnion(
  authorizedRequest: AuthorizedRequest,
  creditUnionId: string,
  details: CreditUnionDetails,
): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({ method: 'PUT', path: creditUnionPath(creditUnionId), body: details })
}

export function changeCreditUnionStatus(
  authorizedRequest: AuthorizedRequest,
  creditUnionId: string,
  change: CreditUnionStatusChange,
): Promise<CreditUnion> {
  return authorizedRequest<CreditUnion>({
    method: 'PATCH',
    path: `${creditUnionPath(creditUnionId)}/status`,
    body: change,
  })
}

export function createSetupCode(authorizedRequest: AuthorizedRequest, creditUnionId: string): Promise<NewSetupCode> {
  return authorizedRequest<NewSetupCode>({ method: 'POST', path: `${creditUnionPath(creditUnionId)}/setup-codes` })
}

export function creditUnionPath(creditUnionId: string): string {
  return `${CREDIT_UNIONS_PATH}/${encodeURIComponent(creditUnionId)}`
}
