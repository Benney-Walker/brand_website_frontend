// Field names match the backend's validation paths, so server field errors map straight onto the form.
export type RegistrationField =
  | 'creditUnion.unionName'
  | 'creditUnion.backendBaseUrl'
  | 'creditUnion.mainBranchName'
  | 'mainBranch.location'
  | 'administrator.firstName'
  | 'administrator.middleName'
  | 'administrator.lastName'
  | 'administrator.dateOfBirth'
  | 'administrator.gender'
  | 'administrator.phoneNumber'
  | 'administrator.email'
  | 'administrator.residentialAddress'
