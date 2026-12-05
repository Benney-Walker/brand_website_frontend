export interface MockRoute {
  readonly method: string
  // Matched against the end of the request URL, so the API base URL doesn't matter.
  readonly path: string
  readonly status: number
  readonly body: unknown
}
