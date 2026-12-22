import type { AdministratorDetails } from './AdministratorDetails'
import type { CreditUnionDetails } from './CreditUnionDetails'
import type { MainBranchDetails } from './MainBranchDetails'

// Mirrors the backend's CreditUnionRegistrationRequest (body of POST /provisioning-jobs).
export interface CreditUnionRegistrationRequest {
  readonly creditUnion: CreditUnionDetails
  readonly administrator: AdministratorDetails
  readonly mainBranch: MainBranchDetails
}
