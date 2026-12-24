import { postWithCredentials } from '../api/httpClient'
import { API_V1_PATH } from '../config/apiConfig'
import type { AuthTokensResponse } from './AuthTokensResponse'
import type { LoginRequest } from './LoginRequest'

const AUTH_PATH = `${API_V1_PATH}/auth`

// The backend answers with the access token in the body and sets the refresh token as an
// HttpOnly cookie, which page scripts can't read.
export function requestLogin(request: LoginRequest): Promise<AuthTokensResponse> {
  return postWithCredentials<AuthTokensResponse>(`${AUTH_PATH}/login`, request)
}

// No body: the refresh token travels in the cookie, and each refresh swaps it for a new one.
export function requestTokenRefresh(): Promise<AuthTokensResponse> {
  return postWithCredentials<AuthTokensResponse>(`${AUTH_PATH}/refresh`)
}

// Ends the sign-in on the backend and clears the cookie. Answers 204.
export function requestLogout(): Promise<void> {
  return postWithCredentials<void>(`${AUTH_PATH}/logout`)
}
