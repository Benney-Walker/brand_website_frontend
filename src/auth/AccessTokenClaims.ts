// The access token claims the website uses, as written by the backend's JwtUtility.
export interface AccessTokenClaims {
  // The signed-in user's email.
  readonly sub: string
  // Spring authorities, for example "ROLE_ADMIN".
  readonly roles: readonly string[]
  // Expiry, in Unix seconds.
  readonly exp: number
}
