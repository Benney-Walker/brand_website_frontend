export interface JsonRequest {
  readonly method: 'GET' | 'POST' | 'PUT'
  // Path from the API root, for example "/api/v1/admin/credit-unions".
  readonly path: string
  readonly body?: unknown
  // Sent as a Bearer token when present.
  readonly accessToken?: string
}
