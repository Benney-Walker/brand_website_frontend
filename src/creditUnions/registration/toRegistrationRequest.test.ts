import { describe, expect, it } from 'vitest'
import { EMPTY_REGISTRATION_VALUES } from './registrationSteps'
import { toRegistrationRequest } from './toRegistrationRequest'

const FILLED_VALUES = {
  ...EMPTY_REGISTRATION_VALUES,
  'creditUnion.unionName': '  Tarkwa Credit Union ',
  'creditUnion.backendBaseUrl': 'https://api.tarkwacu.com ',
  'creditUnion.passwordResetUrl': ' https://reset.tarkwacu.com/password-reset',
  'creditUnion.mainBranchName': ' Tarkwa',
  'mainBranch.location': 'Tarkwa, Western Region ',
  'administrator.firstName': ' Ama',
  'administrator.lastName': 'Mensah ',
  'administrator.dateOfBirth': '1985-06-14',
  'administrator.gender': 'FEMALE',
  'administrator.phoneNumber': '024 123-4567',
  'administrator.email': 'ama.mensah@example.com',
  'administrator.residentialAddress': 'Tarkwa',
}

describe('toRegistrationRequest', () => {
  it('builds the nested request the backend expects, trimmed', () => {
    expect(toRegistrationRequest(FILLED_VALUES)).toEqual({
      creditUnion: {
        unionName: 'Tarkwa Credit Union',
        mainBranchName: 'Tarkwa',
        backendBaseUrl: 'https://api.tarkwacu.com',
        passwordResetUrl: 'https://reset.tarkwacu.com/password-reset',
      },
      administrator: {
        firstName: 'Ama',
        lastName: 'Mensah',
        dateOfBirth: '1985-06-14',
        phoneNumber: '0241234567',
        email: 'ama.mensah@example.com',
        residentialAddress: 'Tarkwa',
        gender: 'FEMALE',
      },
      mainBranch: { location: 'Tarkwa, Western Region' },
    })
  })

  it('includes the middle name only when given', () => {
    const request = toRegistrationRequest({ ...FILLED_VALUES, 'administrator.middleName': ' Serwaa ' })

    expect(request.administrator.middleName).toBe('Serwaa')
  })
})
