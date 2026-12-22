import { parseServerTime } from '../api/parseServerTime'

const DATE_TIME_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

// "5 Dec 2026, 12:00", in the viewer's time zone (Ghana is UTC, so it matches the server).
export function formatDateTime(serverTime: string): string {
  const date = parseServerTime(serverTime)
  if (Number.isNaN(date.getTime())) {
    return serverTime
  }
  return DATE_TIME_FORMAT.format(date)
}
