import { useCallback } from 'react'
import { useAuth } from '../auth/useAuth'
import { AdministratorStep } from '../components/registration/AdministratorStep'
import { CreditUnionStep } from '../components/registration/CreditUnionStep'
import { RegistrationSaved } from '../components/registration/RegistrationSaved'
import type { ReviewSectionKey } from '../components/registration/ReviewSectionKey'
import { ReviewStep } from '../components/registration/ReviewStep'
import { StepByStepFormFrame } from '../components/registration/StepByStepFormFrame'
import { administratorFullName } from '../creditUnions/registration/administratorFullName'
import type { RegistrationFormValues } from '../creditUnions/registration/RegistrationFormValues'
import {
  ADMINISTRATOR_STEP_INDEX,
  CREDIT_UNION_STEP_INDEX,
  REGISTRATION_STEPS,
  REVIEW_STEP_INDEX,
} from '../creditUnions/registration/registrationSteps'
import { toRegistrationRequest } from '../creditUnions/registration/toRegistrationRequest'
import { useStepByStepForm } from '../creditUnions/registration/useStepByStepForm'
import { createProvisioningJob } from '../provisioning/provisioningJobApi'
import { ROUTE_PATHS } from '../routes/routePaths'

const STEP_FOR_SECTION: Readonly<Record<ReviewSectionKey, number>> = {
  creditUnion: CREDIT_UNION_STEP_INDEX,
  administrator: ADMINISTRATOR_STEP_INDEX,
}

// Registration C ("Steps down the side") and After Register A ("Saved, then choose"), 2026-12-22.
export function RegisterCreditUnionPage() {
  const { authorizedRequest } = useAuth()
  const submit = useCallback(
    (values: RegistrationFormValues) => createProvisioningJob(authorizedRequest, toRegistrationRequest(values)),
    [authorizedRequest],
  )
  const form = useStepByStepForm(REGISTRATION_STEPS, submit)
  const { stepIndex, values, errors, result, updateField, goToStep } = form

  if (result !== null) {
    return (
      <RegistrationSaved
        job={result}
        serverAddress={values['creditUnion.backendBaseUrl'].trim()}
        administratorName={administratorFullName(values)}
      />
    )
  }

  return (
    <StepByStepFormFrame
      title="Register a credit union"
      steps={REGISTRATION_STEPS}
      form={form}
      exitPath={ROUTE_PATHS.creditUnions}
      exitLabel="Back to credit unions"
      submitLabel="Register credit union"
      reviewNote="This saves the credit union. Its server is set up in the next step."
    >
      {stepIndex === CREDIT_UNION_STEP_INDEX && <CreditUnionStep values={values} errors={errors} onChange={updateField} />}
      {stepIndex === ADMINISTRATOR_STEP_INDEX && (
        <AdministratorStep values={values} errors={errors} onChange={updateField} />
      )}
      {stepIndex === REVIEW_STEP_INDEX && (
        <ReviewStep values={values} onEditSection={(section) => goToStep(STEP_FOR_SECTION[section])} />
      )}
    </StepByStepFormFrame>
  )
}
