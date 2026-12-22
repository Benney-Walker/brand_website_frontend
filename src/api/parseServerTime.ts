const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/
const HAS_ZONE_PATTERN = /(Z|[+-]\d{2}:?\d{2})$/i

// The backend sends UTC times without a zone ("2026-12-21T10:00:00"). JavaScript would read
// those as local time, so the missing "Z" is added. Date-only values (birth dates) stay local.
export function parseServerTime(value: string): Date {
  if (DATE_ONLY_PATTERN.test(value)) {
    return new Date(`${value}T00:00:00`)
  }
  return new Date(HAS_ZONE_PATTERN.test(value) ? value : `${value}Z`)
}
