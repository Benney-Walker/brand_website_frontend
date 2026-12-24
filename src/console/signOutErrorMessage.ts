import { NetworkError } from '../api/NetworkError'

export const SIGN_OUT_MESSAGES = {
  unreachable: "Can't reach the server, so you're still signed in. Check your connection and try Sign out again.",
  unknown: "Sign out didn't go through, so you're still signed in. Try again.",
} as const

export function signOutErrorMessage(error: unknown): string {
  return error instanceof NetworkError ? SIGN_OUT_MESSAGES.unreachable : SIGN_OUT_MESSAGES.unknown
}
