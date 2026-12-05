import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/ApiError'
import { NetworkError } from '../../api/NetworkError'
import { firstStepWithError } from './firstStepWithError'
import { mapRegistrationError, REGISTRATION_MESSAGES } from './mapRegistrationError'
import { ADMINISTRATOR_STEP_INDEX, CREDIT_UNION_STEP_INDEX, REGISTRATION_STEPS, REVIEW_STEP_INDEX } from './registrationSteps'

describe('mapRegistrationError', () => {
  it('puts a taken name on the name field', () => {
    const failure = mapRegistrationError(new ApiError(409, { code: 'CREDIT_UNION_NAME_TAKEN', message: 'taken' }))

    expect(failure.fieldErrors).toEqual({ 'creditUnion.name': REGISTRATION_MESSAGES.nameTaken })
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(CREDIT_UNION_STEP_INDEX)
  })

  it('puts a taken server address on the URL field', () => {
    const failure = mapRegistrationError(new ApiError(409, { code: 'BACKEND_URL_TAKEN' }))

    expect(failure.fieldErrors['creditUnion.backendBaseUrl']).toBe(REGISTRATION_MESSAGES.urlTaken)
  })

  it('maps validation paths onto fields and sends the admin to that step', () => {
    const failure = mapRegistrationError(
      new ApiError(400, { message: { 'administrator.phoneNumber': 'Phone number must be 10 digits starting with 0' } }),
    )

    expect(failure.fieldErrors).toEqual({
      'administrator.phoneNumber': 'Phone number must be 10 digits starting with 0',
    })
    expect(failure.formMessage).toBeNull()
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(ADMINISTRATOR_STEP_INDEX)
  })

  it('falls back to a general message for a whole missing section', () => {
    const failure = mapRegistrationError(new ApiError(400, { message: { administrator: 'Administrator details are required' } }))

    expect(failure.formMessage).toBe(REGISTRATION_MESSAGES.invalidInput)
  })

  it('relays the credit union server’s own explanation', () => {
    const failure = mapRegistrationError(
      new ApiError(409, { code: 'FIRST_ADMIN_CONFLICT', message: 'A branch named Tarkwa already exists' }),
    )

    expect(failure.formMessage).toBe('A branch named Tarkwa already exists')
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(REVIEW_STEP_INDEX)
  })

  it.each([
    ['CREDIT_UNION_BACKEND_UNAVAILABLE', 502, REGISTRATION_MESSAGES.backendUnavailable],
    ['CREDIT_UNION_BACKEND_REJECTED_KEY', 502, REGISTRATION_MESSAGES.keyRejected],
    ['CREDIT_UNION_PROVISIONING_DISABLED', 502, REGISTRATION_MESSAGES.provisioningDisabled],
    ['PROVISIONING_NOT_CONFIGURED', 503, REGISTRATION_MESSAGES.notConfigured],
    ['CREDIT_UNION_INACTIVE', 403, REGISTRATION_MESSAGES.creditUnionInactive],
  ])('explains %s', (code, status, message) => {
    expect(mapRegistrationError(new ApiError(status, { code })).formMessage).toBe(message)
  })

  it('explains a conflict without a code as a race with another admin', () => {
    expect(mapRegistrationError(new ApiError(409, { message: 'conflict' })).formMessage).toBe(
      REGISTRATION_MESSAGES.concurrentRegistration,
    )
  })

  it('explains an unreachable server', () => {
    expect(mapRegistrationError(new NetworkError(new TypeError('Failed to fetch'))).formMessage).toBe(
      REGISTRATION_MESSAGES.unreachable,
    )
  })
})
