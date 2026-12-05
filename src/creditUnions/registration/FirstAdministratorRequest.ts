import type { AdministratorDetails } from './AdministratorDetails'
import type { MainBranchDetails } from './MainBranchDetails'

// Mirrors the backend's FirstAdministratorRequest, for a credit union that has no administrator yet.
export interface FirstAdministratorRequest {
  readonly administrator: AdministratorDetails
  readonly mainBranch: MainBranchDetails
}
