// Field names match the backend's validation paths, so server field errors map straight onto the form.
export type RegistrationField =
  | 'creditUnion.name'
  | 'creditUnion.backendBaseUrl'
  | 'administrator.firstName'
  | 'administrator.middleName'
  | 'administrator.lastName'
  | 'administrator.dateOfBirth'
  | 'administrator.phoneNumber'
  | 'administrator.email'
  | 'administrator.residentialAddress'
  | 'mainBranch.name'
  | 'mainBranch.location'
