// Mirrors the backend's AuthTokensResponse (login and refresh).
export interface AuthTokensResponse {
  readonly accessToken: string
  readonly refreshToken: string
  readonly accessTokenExpiresInSeconds: number
}
