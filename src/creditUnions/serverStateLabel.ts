import type { CreditUnion } from './CreditUnion'

export const SERVER_STATE_LABELS = {
  online: 'Online',
  offline: 'Offline',
  notSetUp: 'Not set up',
} as const

// Whether the credit union's own server is reachable, as the backend last saw it.
export function serverStateLabel(creditUnion: CreditUnion): string {
  if (!creditUnion.isProvisioned) {
    return SERVER_STATE_LABELS.notSetUp
  }
  return creditUnion.backendStatus === 'ONLINE' ? SERVER_STATE_LABELS.online : SERVER_STATE_LABELS.offline
}
