import type { CreditUnion } from '../creditUnions/CreditUnion'

export function makeCreditUnion(overrides: Partial<CreditUnion> = {}): CreditUnion {
  return {
    id: 'cu-tarkwa',
    name: 'Tarkwa Credit Union',
    backendBaseUrl: 'https://api.tarkwacu.com',
    status: 'ACTIVE',
    createdAt: '2026-12-05T09:30:00Z',
    updatedAt: '2026-12-05T09:30:00Z',
    firstAdministratorProvisioned: true,
    firstAdministratorProvisionedAt: '2026-12-05T09:30:00Z',
    firstAdministratorStaffId: '900001',
    mainBranchId: 'branch-1',
    contactName: 'Ama Serwaa Mensah',
    contactPhone: '0241234567',
    contactEmail: 'ama.mensah@example.com',
    deactivatedAt: null,
    deactivatedBy: null,
    deactivationReason: null,
    backendStatusSynced: true,
    backendStatusSyncError: null,
    ...overrides,
  }
}
