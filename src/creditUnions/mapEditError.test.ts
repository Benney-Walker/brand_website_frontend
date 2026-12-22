import { describe, expect, it } from 'vitest'
import { ApiError } from '../api/ApiError'
import { mapEditError } from './mapEditError'
import { REGISTRATION_MESSAGES } from './registration/mapRegistrationError'

describe('mapEditError', () => {
  it('maps the flat validation paths onto the form fields', () => {
    const failure = mapEditError(new ApiError(400, { message: { backendBaseUrl: 'Backend URL must start with https://' } }))

    expect(failure.fieldErrors).toEqual({ 'creditUnion.backendBaseUrl': 'Backend URL must start with https://' })
  })

  it('handles a taken name like registration does', () => {
    const failure = mapEditError(new ApiError(409, { code: 'CREDIT_UNION_NAME_TAKEN' }))

    expect(failure.fieldErrors).toEqual({ 'creditUnion.unionName': REGISTRATION_MESSAGES.nameTaken })
  })

  it('maps the main branch name too', () => {
    const failure = mapEditError(new ApiError(400, { message: { mainBranchName: 'Main branch name is required' } }))

    expect(failure.fieldErrors).toEqual({ 'creditUnion.mainBranchName': 'Main branch name is required' })
  })

  it('explains a credit union that no longer exists', () => {
    expect(mapEditError(new ApiError(404, { code: 'NOT_FOUND' })).formMessage).toBe(REGISTRATION_MESSAGES.notFound)
  })
})
