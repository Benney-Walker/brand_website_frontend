import { describe, expect, it } from 'vitest'
import { readSetupCodeSheetState } from './readSetupCodeSheetState'

const SHEET = {
  reason: 'serverSetUp',
  creditUnionId: 'cu-tarkwa',
  creditUnionName: 'TARKWA CREDIT UNION',
  setupCode: 'K7MQ-3XWP-9HDA',
  setupCodeSmsSent: true,
  administratorName: 'AMA MENSAH',
  administratorPhone: '0241234567',
  staffId: '900001',
}

describe('readSetupCodeSheetState', () => {
  it('accepts a complete sheet', () => {
    expect(readSetupCodeSheetState(SHEET)).toEqual(SHEET)
  })

  it('rejects nothing (after a reload) and incomplete state', () => {
    expect(readSetupCodeSheetState(null)).toBeNull()
    expect(readSetupCodeSheetState({ ...SHEET, setupCode: undefined })).toBeNull()
    expect(readSetupCodeSheetState({ ...SHEET, reason: 'other' })).toBeNull()
  })
})
