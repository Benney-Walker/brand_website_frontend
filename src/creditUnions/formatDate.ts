import { parseServerTime } from '../api/parseServerTime'

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

// "5 Dec 2026": day first, as dates are written in Ghana.
export function formatDate(serverTime: string): string {
  const date = parseServerTime(serverTime)
  if (Number.isNaN(date.getTime())) {
    return serverTime
  }
  return DATE_FORMAT.format(date)
}
