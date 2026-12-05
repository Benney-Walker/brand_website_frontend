export interface AuthSession {
  readonly email: string
  readonly accessToken: string
  readonly refreshToken: string
  readonly accessTokenExpiresAtMs: number
}
