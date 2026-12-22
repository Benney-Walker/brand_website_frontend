import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'
import { SERVER_SET_UP_MESSAGES, serverSetUpErrorMessage } from './serverSetUpErrorMessage'

describe('serverSetUpErrorMessage', () => {
  it('relays the credit union server’s sentence', () => {
    const error = new ApiError(502, { code: 'BAD_GATEWAY', message: 'The credit union backend failed with HTTP 503' })

    expect(serverSetUpErrorMessage(error)).toBe('It didn’t work. Server said: The credit union backend failed with HTTP 503')
  })

  it('explains a setup that already happened', () => {
    expect(serverSetUpErrorMessage(new ApiError(409, { code: 'CONFLICT' }))).toBe(SERVER_SET_UP_MESSAGES.alreadySetUp)
  })

  it('explains an unreachable Bynex server', () => {
    expect(serverSetUpErrorMessage(new NetworkError(new TypeError('Failed to fetch')))).toBe(
      SERVER_SET_UP_MESSAGES.unreachable,
    )
  })
})
