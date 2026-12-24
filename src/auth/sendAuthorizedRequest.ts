import { ApiError } from '../api/ApiError'
import { requestJson } from '../api/httpClient'
import type { JsonRequest } from '../api/JsonRequest'
import type { AuthSession } from './AuthSession'
import type { SessionAccess } from './SessionAccess'
import { SessionExpiredError } from './SessionExpiredError'
import { isAccessTokenExpired } from './staffSession'

const HTTP_UNAUTHORIZED = 401

// Adds the access token, renews it shortly before it expires or when the server rejects it,
// and ends the session when renewal fails. A request is retried at most once, so a broken
// token can't loop.
export async function sendAuthorizedRequest<TResponse>(
  request: Omit<JsonRequest, 'accessToken'>,
  sessionAccess: SessionAccess,
): Promise<TResponse> {
  const session = await currentValidSession(sessionAccess)
  try {
    return await requestJson<TResponse>({ ...request, accessToken: session.accessToken })
  } catch (error) {
    if (!isUnauthorized(error)) {
      throw error
    }
    const renewed = await sessionAfterRejection(session, sessionAccess)
    return retryWithRenewedSession<TResponse>(request, renewed, sessionAccess)
  }
}

async function retryWithRenewedSession<TResponse>(
  request: Omit<JsonRequest, 'accessToken'>,
  renewed: AuthSession,
  sessionAccess: SessionAccess,
): Promise<TResponse> {
  try {
    return await requestJson<TResponse>({ ...request, accessToken: renewed.accessToken })
  } catch (error) {
    if (isUnauthorized(error)) {
      // A brand-new token was refused too, so the account itself has lost access.
      sessionAccess.endSession()
      throw new SessionExpiredError({ cause: error })
    }
    throw error
  }
}

async function currentValidSession(sessionAccess: SessionAccess): Promise<AuthSession> {
  const session = sessionAccess.getSession()
  if (session === null) {
    throw new SessionExpiredError()
  }
  if (isAccessTokenExpired(session, Date.now())) {
    return renewSession(sessionAccess)
  }
  return session
}

// Another request may have renewed the token while this one was out; then that token is used
// instead of refreshing again.
function sessionAfterRejection(rejected: AuthSession, sessionAccess: SessionAccess): Promise<AuthSession> {
  const latest = sessionAccess.getSession()
  if (latest !== null && latest.accessToken !== rejected.accessToken) {
    return Promise.resolve(latest)
  }
  return renewSession(sessionAccess)
}

async function renewSession(sessionAccess: SessionAccess): Promise<AuthSession> {
  try {
    return await sessionAccess.renewSession()
  } catch (error) {
    sessionAccess.endSession()
    throw new SessionExpiredError({ cause: error })
  }
}

function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === HTTP_UNAUTHORIZED
}
