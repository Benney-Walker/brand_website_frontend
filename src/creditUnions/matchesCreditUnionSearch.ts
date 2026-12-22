import type { CreditUnion } from './CreditUnion'

export function matchesCreditUnionSearch(creditUnion: CreditUnion, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length === 0) {
    return true
  }
  return [
    creditUnion.name,
    creditUnion.backendBaseUrl,
    creditUnion.mainBranchName,
    creditUnion.clientName,
    creditUnion.clientContact,
  ].some((value) => value.toLowerCase().includes(normalizedQuery))
}
