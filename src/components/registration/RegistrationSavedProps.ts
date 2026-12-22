import type { ProvisioningJob } from '../../provisioning/ProvisioningJob'

export interface RegistrationSavedProps {
  readonly job: ProvisioningJob
  readonly serverAddress: string
  readonly administratorName: string
}
