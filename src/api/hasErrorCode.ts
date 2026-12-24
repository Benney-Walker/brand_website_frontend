import { ApiError } from './ApiError'
import type { ErrorCode } from './ErrorCode'

export function hasErrorCode(error: unknown, code: ErrorCode): boolean {
  return error instanceof ApiError && error.code === code
}
