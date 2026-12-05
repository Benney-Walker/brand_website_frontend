import type { AuthorizedRequest } from '../auth/AuthorizedRequest'
import { API_V1_PATH } from '../config/apiConfig'
import type { CreditUnion } from './CreditUnion'
import type { CreditUnionRegistrationRequest } from './registration/CreditUnionRegistrationRequest'
import type { CreditUnionRegistrationResponse } from './registration/CreditUnionRegistrationResponse'

const CREDIT_UNIONS_PATH = `${API_V1_PATH}/admin/credit-unions`

export async function fetchCreditUnions(authorizedRequest: AuthorizedRequest): Promise<CreditUnion[]> {
  const creditUnions = await authorizedRequest<unknown>({ method: 'GET', path: CREDIT_UNIONS_PATH })
  // Guards the table against a misconfigured server (for example the wrong VITE_API_BASE_URL).
  if (!Array.isArray(creditUnions)) {
    throw new Error('The credit union list response is not an array')
  }
  return creditUnions as CreditUnion[]
}

export function registerCreditUnion(
  authorizedRequest: AuthorizedRequest,
  request: CreditUnionRegistrationRequest,
): Promise<CreditUnionRegistrationResponse> {
  return authorizedRequest<CreditUnionRegistrationResponse>({ method: 'POST', path: CREDIT_UNIONS_PATH, body: request })
}
