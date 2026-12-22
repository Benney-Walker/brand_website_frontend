import { describe, expect, it } from 'vitest'
import { ApiError } from '../../api/ApiError'
import { NetworkError } from '../../api/NetworkError'
import { firstStepWithError } from './firstStepWithError'
import { mapRegistrationError, REGISTRATION_MESSAGES } from './mapRegistrationError'
import { ADMINISTRATOR_STEP_INDEX, CREDIT_UNION_STEP_INDEX, REGISTRATION_STEPS, REVIEW_STEP_INDEX } from './registrationSteps'

describe('mapRegistrationError', () => {
  it('puts a taken name on the name field once the backend sends specific codes', () => {
    const failure = mapRegistrationError(new ApiError(409, { code: 'CREDIT_UNION_NAME_TAKEN', message: 'taken' }))

    expect(failure.fieldErrors).toEqual({ 'creditUnion.unionName': REGISTRATION_MESSAGES.nameTaken })
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(CREDIT_UNION_STEP_INDEX)
  })

  it('shows the server’s sentence for a conflict while the code is the status name', () => {
    const failure = mapRegistrationError(
      new ApiError(409, { code: 'CONFLICT', message: 'A credit union named TARKWA CREDIT UNION already exists' }),
    )

    expect(failure.formMessage).toBe('A credit union named TARKWA CREDIT UNION already exists')
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(REVIEW_STEP_INDEX)
  })

  it('maps validation paths onto fields and sends the admin to that step', () => {
    const failure = mapRegistrationError(
      new ApiError(400, { message: { 'administrator.gender': 'Gender must be MALE or FEMALE' } }),
    )

    expect(failure.fieldErrors).toEqual({ 'administrator.gender': 'Gender must be MALE or FEMALE' })
    expect(failure.formMessage).toBeNull()
    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(ADMINISTRATOR_STEP_INDEX)
  })

  it('maps the main branch location onto the first step', () => {
    const failure = mapRegistrationError(new ApiError(400, { message: { 'mainBranch.location': 'Main branch location is required' } }))

    expect(firstStepWithError(REGISTRATION_STEPS, failure.fieldErrors)).toBe(CREDIT_UNION_STEP_INDEX)
  })

  it('falls back to a general message for a whole missing section', () => {
    const failure = mapRegistrationError(new ApiError(400, { message: { administrator: 'Administrator details are required' } }))

    expect(failure.formMessage).toBe(REGISTRATION_MESSAGES.invalidInput)
  })

  it('uses a general conflict message when the server gives no sentence', () => {
    expect(mapRegistrationError(new ApiError(409, null)).formMessage).toBe(REGISTRATION_MESSAGES.conflict)
  })

  it('explains an unreachable server', () => {
    expect(mapRegistrationError(new NetworkError(new TypeError('Failed to fetch'))).formMessage).toBe(
      REGISTRATION_MESSAGES.unreachable,
    )
  })
})
