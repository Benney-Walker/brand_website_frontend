import type { SetupCodeSheetState } from './SetupCodeSheetState'

// Navigation state can be anything (or nothing, after a reload), so it is checked before use.
export function readSetupCodeSheetState(state: unknown): SetupCodeSheetState | null {
  if (typeof state !== 'object' || state === null) {
    return null
  }
  const candidate = state as Record<string, unknown>
  const hasStrings = ['creditUnionId', 'creditUnionName', 'setupCode', 'administratorName', 'administratorPhone'].every(
    (key) => typeof candidate[key] === 'string',
  )
  const hasReason = candidate.reason === 'serverSetUp' || candidate.reason === 'newCode'
  const hasStaffId = candidate.staffId === null || typeof candidate.staffId === 'string'
  if (!hasStrings || !hasReason || !hasStaffId || typeof candidate.setupCodeSmsSent !== 'boolean') {
    return null
  }
  return candidate as unknown as SetupCodeSheetState
}
