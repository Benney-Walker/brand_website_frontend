// The credentials were right, but the account isn't a Bynex Labs staff (ADMIN) account.
// Client accounts share the same login endpoint, so the website has to check this itself.
export class NotStaffAccountError extends Error {
  constructor() {
    super('This account does not have the ADMIN role')
    this.name = 'NotStaffAccountError'
  }
}
