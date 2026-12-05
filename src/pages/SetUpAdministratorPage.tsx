import { useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useAuth } from '../auth/useAuth'
import { AdministratorSetUpSuccess } from '../components/registration/AdministratorSetUpSuccess'
import { AdministratorStep } from '../components/registration/AdministratorStep'
import { MainBranchStep } from '../components/registration/MainBranchStep'
import type { ReviewSectionKey } from '../components/registration/ReviewSectionKey'
import { ReviewStep } from '../components/registration/ReviewStep'
import { StepByStepFormFrame } from '../components/registration/StepByStepFormFrame'
import frameStyles from '../components/registration/StepByStepFormFrame.module.css'
import { provisionFirstAdministrator } from '../creditUnions/creditUnionApi'
import { administratorFullName } from '../creditUnions/registration/administratorFullName'
import type { RegistrationFormValues } from '../creditUnions/registration/RegistrationFormValues'
import {
  ADMINISTRATOR_SETUP_STEPS,
  SETUP_ADMINISTRATOR_STEP_INDEX,
  SETUP_MAIN_BRANCH_STEP_INDEX,
  SETUP_REVIEW_STEP_INDEX,
} from '../creditUnions/registration/registrationSteps'
import { toFirstAdministratorRequest } from '../creditUnions/registration/toFirstAdministratorRequest'
import { useStepByStepForm } from '../creditUnions/registration/useStepByStepForm'
import { useCreditUnion } from '../creditUnions/useCreditUnion'
import { creditUnionDetailsPath } from '../routes/creditUnionPaths'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'

const STEP_FOR_SECTION: Readonly<Record<ReviewSectionKey, number>> = {
  creditUnion: SETUP_ADMINISTRATOR_STEP_INDEX,
  administrator: SETUP_ADMINISTRATOR_STEP_INDEX,
  mainBranch: SETUP_MAIN_BRANCH_STEP_INDEX,
}

// For credit unions registered before registration included the administrator.
// Reuses the step-by-step style Ben chose for registration.
export function SetUpAdministratorPage() {
  const { creditUnionId = '' } = useParams()
  const { authorizedRequest } = useAuth()
  const navigate = useNavigate()
  const { creditUnion, isLoading, loadError, isMissing, reload } = useCreditUnion(creditUnionId)
  const submit = useCallback(
    (values: RegistrationFormValues) =>
      provisionFirstAdministrator(authorizedRequest, creditUnionId, toFirstAdministratorRequest(values)),
    [authorizedRequest, creditUnionId],
  )
  const form = useStepByStepForm(ADMINISTRATOR_SETUP_STEPS, submit)
  const { stepIndex, values, errors, result, updateField, goToStep } = form
  const detailsPath = creditUnionDetailsPath(creditUnionId)

  if (result !== null) {
    return (
      <div className={frameStyles.page}>
        <div className={frameStyles.card}>
          <AdministratorSetUpSuccess
            result={result}
            administratorName={administratorFullName(values)}
            onDone={() => navigate(detailsPath)}
          />
        </div>
      </div>
    )
  }
  if (isLoading) {
    return <p role="status">Loading credit union…</p>
  }
  if (loadError !== null) {
    return (
      <div role="alert">
        <p>{loadError}</p>
        <button type="button" className={controls.secondaryButton} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }
  if (isMissing || creditUnion === null) {
    return (
      <div>
        <p>This credit union wasn't found.</p>
        <Link to={ROUTE_PATHS.creditUnions}>Back to credit unions</Link>
      </div>
    )
  }
  if (creditUnion.status === 'INACTIVE') {
    return (
      <div className={frameStyles.page}>
        <div className={frameStyles.card}>
          <h1 className={frameStyles.title}>{creditUnion.name} is deactivated</h1>
          <p>Activate it before setting up an administrator.</p>
          <Link to={detailsPath} className={controls.secondaryButton}>
            Back to {creditUnion.name}
          </Link>
        </div>
      </div>
    )
  }
  if (creditUnion.firstAdministratorProvisioned) {
    return (
      <div className={frameStyles.page}>
        <div className={frameStyles.card}>
          <h1 className={frameStyles.title}>{creditUnion.name} already has an administrator</h1>
          <Link to={detailsPath} className={controls.secondaryButton}>
            Back to {creditUnion.name}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <StepByStepFormFrame
      title={`Set up an administrator for ${creditUnion.name}`}
      steps={ADMINISTRATOR_SETUP_STEPS}
      form={form}
      exitPath={detailsPath}
      exitLabel={`Back to ${creditUnion.name}`}
      submitLabel="Set up administrator"
    >
      {stepIndex === SETUP_ADMINISTRATOR_STEP_INDEX && (
        <AdministratorStep values={values} errors={errors} onChange={updateField} />
      )}
      {stepIndex === SETUP_MAIN_BRANCH_STEP_INDEX && (
        <MainBranchStep values={values} errors={errors} onChange={updateField} />
      )}
      {stepIndex === SETUP_REVIEW_STEP_INDEX && (
        <ReviewStep
          values={values}
          includesCreditUnion={false}
          onEditSection={(section) => goToStep(STEP_FOR_SECTION[section])}
        />
      )}
    </StepByStepFormFrame>
  )
}
