import type { Gender } from './Gender'

// Mirrors the backend's AdministratorDetailsRequest: the person registering the credit union,
// who becomes its first administrator.
export interface AdministratorDetails {
  readonly firstName: string
  readonly middleName?: string
  readonly lastName: string
  // yyyy-MM-dd
  readonly dateOfBirth: string
  readonly phoneNumber: string
  readonly email: string
  readonly residentialAddress: string
  readonly gender: Gender
}
