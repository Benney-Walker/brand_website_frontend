import type { ApiErrorBody } from './ApiErrorBody'

// Thrown for every non-2xx response so callers can branch on the status and the backend's code.
export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly body: ApiErrorBody | null

  constructor(status: number, body: ApiErrorBody | null) {
    super(describeFailure(status, body))
    this.name = 'ApiError'
    this.status = status
    this.code = body?.code ?? null
    this.body = body
  }
}

function describeFailure(status: number, body: ApiErrorBody | null): string {
  if (typeof body?.message === 'string') {
    return `HTTP ${status}: ${body.message}`
  }
  return `HTTP ${status}`
}
