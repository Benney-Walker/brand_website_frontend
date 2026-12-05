import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/ApiError'
import { NetworkError } from '../api/NetworkError'
import { LOGIN_MESSAGES, loginErrorMessage } from './loginErrorMessage'
import { NotStaffAccountError } from './NotStaffAccountError'

describe('loginErrorMessage', () => {
  it.each([
    [new ApiError(401, { message: 'Invalid email or password' }), LOGIN_MESSAGES.wrongCredentials],
    [new ApiError(403, { message: 'Account is not active' }), LOGIN_MESSAGES.accountInactive],
    [new ApiError(400, { message: { email: 'Email is required' } }), LOGIN_MESSAGES.invalidInput],
    [new ApiError(500, null), LOGIN_MESSAGES.serverProblem],
    [new ApiError(502, null), LOGIN_MESSAGES.serverProblem],
    [new ApiError(418, null), LOGIN_MESSAGES.unknown],
    [new NetworkError(new TypeError('Failed to fetch')), LOGIN_MESSAGES.unreachable],
    [new NotStaffAccountError(), LOGIN_MESSAGES.notStaff],
    [new Error('anything else'), LOGIN_MESSAGES.unknown],
  ])('maps %s to the right message', (error, expectedMessage) => {
    expect(loginErrorMessage(error)).toBe(expectedMessage)
  })
})
