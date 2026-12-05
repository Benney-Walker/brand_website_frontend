import { useCallback } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { AdministratorStep } from '../components/registration/AdministratorStep'
import { CreditUnionStep } from '../components/registration/CreditUnionStep'
import { MainBranchStep } from '../components/registration/MainBranchStep'
import { RegistrationSuccess } from '../components/registration/RegistrationSuccess'
import type { ReviewSectionKey } from '../components/registration/ReviewSectionKey'
import { ReviewStep } from '../components/registration/ReviewStep'
import { StepByStepFormFrame } from '../components/registration/StepByStepFormFrame'
import frameStyles from '../components/registration/StepByStepFormFrame.module.css'
import { registerCreditUnion } from '../creditUnions/creditUnionApi'
import { administratorFullName } from '../creditUnions/registration/administratorFullName'
import type { RegistrationFormValues } from '../creditUnions/registration/RegistrationFormValues'
import {
  ADMINISTRATOR_STEP_INDEX,
  CREDIT_UNION_STEP_INDEX,
  MAIN_BRANCH_STEP_INDEX,
  REGISTRATION_STEPS,
  REVIEW_STEP_INDEX,
} from '../creditUnions/registration/registrationSteps'
import { toRegistrationRequest } from '../creditUnions/registration/toRegistrationRequest'
import { useStepByStepForm } from '../creditUnions/registration/useStepByStepForm'
import { ROUTE_PATHS } from '../routes/routePaths'

const STEP_FOR_SECTION: Readonly<Record<ReviewSectionKey, number>> = {
  creditUnion: CREDIT_UNION_STEP_INDEX,
  administrator: ADMINISTRATOR_STEP_INDEX,
  mainBranch: MAIN_BRANCH_STEP_INDEX,
}

// Registration form style 1 ("Step by step"), chosen by Ben on 2026-12-05.
export function RegisterCreditUnionPage() {
  const { authorizedRequest } = useAuth()
  const navigate = useNavigate()
  const submit = useCallback(
    (values: RegistrationFormValues) => registerCreditUnion(authorizedRequest, toRegistrationRequest(values)),
    [authorizedRequest],
  )
  const form = useStepByStepForm(REGISTRATION_STEPS, submit)
  const { stepIndex, values, errors, result, updateField, goToStep } = form

  if (result !== null) {
    return (
      <div className={frameStyles.page}>
        <div className={frameStyles.card}>
          <RegistrationSuccess
            result={result}
            administratorName={administratorFullName(values)}
            onDone={() => navigate(ROUTE_PATHS.creditUnions)}
          />
        </div>
      </div>
    )
  }

  return (
    <StepByStepFormFrame
      title="Register credit union"
      steps={REGISTRATION_STEPS}
      form={form}
      exitPath={ROUTE_PATHS.creditUnions}
      exitLabel="Back to credit unions"
      submitLabel="Register credit union"
    >
      {stepIndex === CREDIT_UNION_STEP_INDEX && <CreditUnionStep values={values} errors={errors} onChange={updateField} />}
      {stepIndex === ADMINISTRATOR_STEP_INDEX && (
        <AdministratorStep values={values} errors={errors} onChange={updateField} />
      )}
      {stepIndex === MAIN_BRANCH_STEP_INDEX && <MainBranchStep values={values} errors={errors} onChange={updateField} />}
      {stepIndex === REVIEW_STEP_INDEX && (
        <ReviewStep values={values} includesCreditUnion onEditSection={(section) => goToStep(STEP_FOR_SECTION[section])} />
      )}
    </StepByStepFormFrame>
  )
}
