// Held in memory only, so a reload starts with a refresh from the cookie.
export interface AuthSession {
  readonly email: string
  readonly accessToken: string
  readonly accessTokenExpiresAtMs: number
}
