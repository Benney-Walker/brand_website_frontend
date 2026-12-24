import type { CreditUnion } from '../creditUnions/CreditUnion'

export function makeCreditUnion(overrides: Partial<CreditUnion> = {}): CreditUnion {
  return {
    id: 'cu-tarkwa',
    name: 'TARKWA CREDIT UNION',
    mainBranchName: 'TARKWA',
    location: 'Tarkwa, Western Region',
    clientName: 'AMA MENSAH',
    clientContact: '0241234567',
    backendBaseUrl: 'https://api.tarkwacu.com',
    passwordResetUrl: 'https://reset.tarkwacu.com/password-reset',
    status: 'ACTIVE',
    isProvisioned: true,
    provisionedAt: '2026-12-05T09:31:00',
    backendStatus: 'ONLINE',
    deactivatedAt: null,
    deactivationReason: null,
    createdAt: '2026-12-05T09:30:00',
    updatedAt: '2026-12-05T09:31:00',
    ...overrides,
  }
}
