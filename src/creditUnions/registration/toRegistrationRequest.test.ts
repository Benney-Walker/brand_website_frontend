import { describe, expect, it } from 'vitest'
import { EMPTY_REGISTRATION_VALUES } from './registrationSteps'
import { toRegistrationRequest } from './toRegistrationRequest'

const FILLED_VALUES = {
  ...EMPTY_REGISTRATION_VALUES,
  'creditUnion.name': '  Tarkwa Credit Union ',
  'creditUnion.backendBaseUrl': 'https://api.tarkwacu.com ',
  'administrator.firstName': ' Ama',
  'administrator.lastName': 'Mensah ',
  'administrator.dateOfBirth': '1985-06-14',
  'administrator.phoneNumber': '024 123-4567',
  'administrator.email': 'ama.mensah@example.com',
  'administrator.residentialAddress': 'Tarkwa',
  'mainBranch.name': 'Tarkwa',
  'mainBranch.location': 'Tarkwa, Western Region',
}

describe('toRegistrationRequest', () => {
  it('builds the nested request the backend expects, trimmed', () => {
    expect(toRegistrationRequest(FILLED_VALUES)).toEqual({
      creditUnion: { name: 'Tarkwa Credit Union', backendBaseUrl: 'https://api.tarkwacu.com' },
      administrator: {
        firstName: 'Ama',
        lastName: 'Mensah',
        dateOfBirth: '1985-06-14',
        phoneNumber: '0241234567',
        email: 'ama.mensah@example.com',
        residentialAddress: 'Tarkwa',
      },
      mainBranch: { name: 'Tarkwa', location: 'Tarkwa, Western Region' },
    })
  })

  it('includes the middle name only when given', () => {
    const request = toRegistrationRequest({ ...FILLED_VALUES, 'administrator.middleName': ' Serwaa ' })

    expect(request.administrator.middleName).toBe('Serwaa')
  })
})
