import { describe, expect, it } from 'vitest'
import { validateRegistrationField } from './validateRegistrationField'

describe('validateRegistrationField', () => {
  it.each([
    ['creditUnion.unionName', 'Tarkwa Credit Union'],
    ['creditUnion.mainBranchName', 'Tarkwa'],
    ['administrator.gender', 'FEMALE'],
    ['administrator.gender', 'MALE'],
    ['creditUnion.backendBaseUrl', 'https://api.tarkwacu.com'],
    ['creditUnion.passwordResetUrl', 'https://reset.tarkwacu.com/password-reset'],
    ['administrator.middleName', ''],
    ['administrator.dateOfBirth', '1985-06-14'],
    ['administrator.phoneNumber', '024 123 4567'],
    ['administrator.email', 'ama.mensah@example.com'],
  ] as const)('accepts a valid %s', (field, value) => {
    expect(validateRegistrationField(field, value)).toBeUndefined()
  })

  it.each([
    ['creditUnion.unionName', ''],
    ['creditUnion.unionName', 'x'.repeat(151)],
    ['creditUnion.mainBranchName', 'x'.repeat(151)],
    ['administrator.gender', ''],
    ['administrator.gender', 'OTHER'],
    ['creditUnion.backendBaseUrl', 'http://api.tarkwacu.com'],
    ['creditUnion.backendBaseUrl', 'api.tarkwacu.com'],
    ['creditUnion.backendBaseUrl', 'https://api.tarkwacu.com?x=1'],
    ['creditUnion.passwordResetUrl', ''],
    ['creditUnion.passwordResetUrl', 'http://reset.tarkwacu.com'],
    ['creditUnion.passwordResetUrl', 'https://reset.tarkwacu.com/password-reset?staffId=1'],
    ['creditUnion.passwordResetUrl', 'https://reset.tarkwacu.com/#top'],
    ['administrator.firstName', '   '],
    ['administrator.middleName', 'x'.repeat(101)],
    ['administrator.dateOfBirth', '2999-01-01'],
    ['administrator.dateOfBirth', ''],
    ['administrator.phoneNumber', '241234567'],
    ['administrator.phoneNumber', '+233241234567'],
    ['administrator.email', 'ama@'],
    ['mainBranch.location', ''],
  ] as const)('rejects %s = "%s"', (field, value) => {
    expect(validateRegistrationField(field, value)).toBeTypeOf('string')
  })
})
