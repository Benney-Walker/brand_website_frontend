// Mirrors the backend's AuthTokensResponse. The refresh token is never in a body: it is in the
// HttpOnly cookie, out of reach of page scripts.
export interface AuthTokensResponse {
  readonly accessToken: string
  readonly accessTokenExpiresInSeconds: number
}
