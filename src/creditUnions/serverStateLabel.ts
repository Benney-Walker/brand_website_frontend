import type { CreditUnion } from './CreditUnion'

export const SERVER_STATE_LABELS = {
  upToDate: 'Up to date',
  missedChange: 'Missed the last change',
  notSetUp: 'Not set up',
} as const

// backendStatus says whether the credit union's own server got the last status command
// (ONLINE) or not (OFFLINE), as Ben approved on 24 Dec. It is not a live up-or-down check.
export function serverStateLabel(creditUnion: CreditUnion): string {
  if (!creditUnion.isProvisioned) {
    return SERVER_STATE_LABELS.notSetUp
  }
  return creditUnion.backendStatus === 'ONLINE' ? SERVER_STATE_LABELS.upToDate : SERVER_STATE_LABELS.missedChange
}
