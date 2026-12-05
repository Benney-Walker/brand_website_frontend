// The access token could not be read. The backend always issues well-formed tokens,
// so this points at a corrupted or foreign token.
export class InvalidAccessTokenError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'InvalidAccessTokenError'
  }
}
