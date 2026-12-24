import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'
import { ACTION_MESSAGES, actionErrorMessage } from './actionErrorMessage'

describe('actionErrorMessage', () => {
  it.each([
    [new ApiError(409, { code: 'CREDIT_UNION_NOT_PROVISIONED', message: 'not set up' }), ACTION_MESSAGES.notSetUp],
    [new ApiError(403, { code: 'ACCESS_DENIED', message: 'Access denied' }), ACTION_MESSAGES.forbidden],
    [new ApiError(404, { code: 'RESOURCE_NOT_FOUND', message: 'Credit union with x was not found' }), ACTION_MESSAGES.notFound],
    [new NetworkError(new TypeError('Failed to fetch')), ACTION_MESSAGES.unreachable],
    [new ApiError(500, { code: 'INTERNAL_ERROR' }), ACTION_MESSAGES.unknown],
  ])('maps %s to the right message', (error, expected) => {
    expect(actionErrorMessage(error)).toBe(expected)
  })
})
