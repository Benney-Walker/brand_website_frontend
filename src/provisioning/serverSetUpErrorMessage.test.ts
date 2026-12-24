import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'
import { SERVER_SET_UP_MESSAGES, serverSetUpErrorMessage } from './serverSetUpErrorMessage'

describe('serverSetUpErrorMessage', () => {
  it('relays the credit union server’s sentence', () => {
    const error = new ApiError(502, { code: 'CREDIT_UNION_BACKEND_ERROR', message: 'The credit union backend failed with HTTP 503' })

    expect(serverSetUpErrorMessage(error)).toBe('It didn’t work. Server said: The credit union backend failed with HTTP 503')
  })

  it('explains a setup that already happened', () => {
    const error = new ApiError(409, { code: 'JOB_ALREADY_PROVISIONED', message: 'This job is already provisioned' })

    expect(serverSetUpErrorMessage(error)).toBe(SERVER_SET_UP_MESSAGES.alreadySetUp)
  })

  it('says the Bynex server is missing its provisioning key', () => {
    const error = new ApiError(503, { code: 'PROVISIONING_NOT_CONFIGURED', message: 'PROVISIONING_API_KEY is not set' })

    expect(serverSetUpErrorMessage(error)).toBe(SERVER_SET_UP_MESSAGES.notConfigured)
  })

  it('explains an unreachable Bynex server', () => {
    expect(serverSetUpErrorMessage(new NetworkError(new TypeError('Failed to fetch')))).toBe(
      SERVER_SET_UP_MESSAGES.unreachable,
    )
  })
})
