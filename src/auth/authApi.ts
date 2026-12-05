import { postJson } from '../api/httpClient'
import { API_V1_PATH } from '../config/apiConfig'
import type { AuthTokensResponse } from './AuthTokensResponse'
import type { LoginRequest } from './LoginRequest'
import type { RefreshTokenRequest } from './RefreshTokenRequest'

const AUTH_PATH = `${API_V1_PATH}/auth`

export function requestLogin(request: LoginRequest): Promise<AuthTokensResponse> {
  return postJson<AuthTokensResponse>(`${AUTH_PATH}/login`, request)
}

export function requestTokenRefresh(refreshToken: string): Promise<AuthTokensResponse> {
  const request: RefreshTokenRequest = { refreshToken }
  return postJson<AuthTokensResponse>(`${AUTH_PATH}/refresh`, request)
}
