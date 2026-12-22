import type { SetupCodeSheetReason } from './SetupCodeSheetReason'

// Passed in the navigation state, never the URL, so the code isn't kept in the address bar or
// browser history.
export interface SetupCodeSheetState {
  readonly reason: SetupCodeSheetReason
  readonly creditUnionId: string
  readonly creditUnionName: string
  readonly setupCode: string
  readonly setupCodeSmsSent: boolean
  readonly administratorName: string
  readonly administratorPhone: string
  // Only after a server setup, and only when the administrator was created by it.
  readonly staffId: string | null
}
