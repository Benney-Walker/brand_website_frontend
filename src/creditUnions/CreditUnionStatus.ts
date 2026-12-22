// Mirrors the backend's UnionStatus. A credit union whose server isn't set up yet is DEACTIVATED
// with isProvisioned false.
export type CreditUnionStatus = 'ACTIVE' | 'DEACTIVATED'
