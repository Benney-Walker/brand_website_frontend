// The request never got an HTTP response: server down, wrong URL, offline, or blocked by CORS.
export class NetworkError extends Error {
  constructor(cause: unknown) {
    super('The server could not be reached', { cause })
    this.name = 'NetworkError'
  }
}
