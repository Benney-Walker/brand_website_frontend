import { makeAccessToken } from './makeAccessToken'

const FIFTEEN_MINUTES_SECONDS = 900
const MILLIS_PER_SECOND = 1000

export const STAFF_EMAIL = 'kofi@bynexlabs.com'

export function futureExpirySeconds(): number {
  return Math.floor(Date.now() / MILLIS_PER_SECOND) + FIFTEEN_MINUTES_SECONDS
}

export function staffTokens(roles: string[] = ['ROLE_ADMIN'], refreshToken = 'refresh-token') {
  return {
    accessToken: makeAccessToken({ sub: STAFF_EMAIL, roles, exp: futureExpirySeconds() }),
    refreshToken,
    tokenType: 'Bearer',
    accessTokenExpiresInSeconds: FIFTEEN_MINUTES_SECONDS,
  }
}
