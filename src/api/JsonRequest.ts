export interface JsonRequest {
  readonly method: 'GET' | 'POST' | 'PUT' | 'PATCH'
  // Path from the API root, for example "/api/v1/credit-unions".
  readonly path: string
  readonly body?: unknown
  // Sent as a Bearer token when present.
  readonly accessToken?: string
  // True for the sign-in calls, so the browser stores and sends the refresh-token cookie,
  // which lives on the backend's own domain.
  readonly withCredentials?: boolean
}
