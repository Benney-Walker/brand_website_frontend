// The error shape every backend endpoint returns (GlobalExceptionHandler and the security handlers).
export interface ApiErrorBody {
  readonly timestamp?: string
  readonly status?: number
  readonly error?: string
  // A sentence for most errors; field name to message for validation errors.
  readonly message?: string | Readonly<Record<string, string>>
  readonly path?: string
  // Only on business errors. Branch on this, never on the English message.
  readonly code?: string
}
