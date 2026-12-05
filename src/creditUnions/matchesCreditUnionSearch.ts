import type { CreditUnion } from './CreditUnion'

export function matchesCreditUnionSearch(creditUnion: CreditUnion, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase()
  if (normalizedQuery.length === 0) {
    return true
  }
  return searchableValues(creditUnion).some((value) => value.toLowerCase().includes(normalizedQuery))
}

function searchableValues(creditUnion: CreditUnion): string[] {
  const candidates = [
    creditUnion.name,
    creditUnion.backendBaseUrl,
    creditUnion.contactName,
    creditUnion.contactPhone,
    creditUnion.contactEmail,
  ]
  return candidates.filter((value): value is string => value !== null)
}
