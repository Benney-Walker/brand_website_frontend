import type { CreditUnionBadge } from '../creditUnions/CreditUnionBadge'

// Example rows for the login page's picture of the console. They describe the product, not real data.
export const LOGIN_PREVIEW_ROWS: ReadonlyArray<{ readonly name: string; readonly badge: CreditUnionBadge }> = [
  { name: 'ASANKRANGWA CREDIT UNION', badge: { label: 'Active', tone: 'success' } },
  { name: 'NSUTA MINERS CREDIT UNION', badge: { label: 'Deactivated', tone: 'neutral' } },
  { name: 'TARKWA CREDIT UNION', badge: { label: 'Not set up', tone: 'warning' } },
]
