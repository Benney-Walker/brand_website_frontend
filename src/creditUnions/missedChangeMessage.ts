import type { CreditUnion } from './CreditUnion'

// What the missed status command means for the people at that credit union.
export function missedChangeMessage(creditUnion: CreditUnion): string {
  return creditUnion.status === 'DEACTIVATED'
    ? 'Its server didn’t get this change, so its staff may still be able to sign in there.'
    : 'Its server didn’t get this change, so its apps may still show the suspended screen.'
}
