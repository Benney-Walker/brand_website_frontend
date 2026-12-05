export interface MissingAdministratorCardProps {
  readonly creditUnionId: string
  // A deactivated credit union can't get an administrator (backend: CREDIT_UNION_INACTIVE).
  readonly isInactive: boolean
}
