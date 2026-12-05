// The session could not be renewed, so the user has been signed out and must sign in again.
export class SessionExpiredError extends Error {
  constructor(options?: ErrorOptions) {
    super('The session has expired', options)
    this.name = 'SessionExpiredError'
  }
}
