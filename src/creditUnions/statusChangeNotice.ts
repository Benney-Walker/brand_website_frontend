import type { PageNotice } from '../components/details/PageNotice'
import type { CreditUnion } from './CreditUnion'

// After activating or deactivating: the change holds here either way, but its own server may
// not have been told (backendStatus OFFLINE), and then it doesn't block or unblock its staff yet.
export function statusChangeNotice(updated: CreditUnion): PageNotice {
  const isDeactivated = updated.status === 'DEACTIVATED'
  const done = isDeactivated ? `${updated.name} deactivated.` : `${updated.name} activated.`
  if (!updated.isProvisioned || updated.backendStatus === 'ONLINE') {
    return { text: done, tone: 'success' }
  }
  const missed = isDeactivated
    ? 'Its server couldn’t be told, so its staff may still be able to sign in there.'
    : 'Its server couldn’t be told, so its apps may still show the suspended screen.'
  return { text: `${done} ${missed}`, tone: 'warning' }
}
