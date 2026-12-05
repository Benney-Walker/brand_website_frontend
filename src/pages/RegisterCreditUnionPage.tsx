import { type FormEvent, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { SessionExpiredError } from '../auth/SessionExpiredError'
import { useAuth } from '../auth/useAuth'
import { AdministratorStep } from '../components/registration/AdministratorStep'
import { CreditUnionStep } from '../components/registration/CreditUnionStep'
import { MainBranchStep } from '../components/registration/MainBranchStep'
import { RegistrationStepper } from '../components/registration/RegistrationStepper'
import { RegistrationSuccess } from '../components/registration/RegistrationSuccess'
import { ReviewStep } from '../components/registration/ReviewStep'
import { registerCreditUnion } from '../creditUnions/creditUnionApi'
import { administratorFullName } from '../creditUnions/registration/administratorFullName'
import type { CreditUnionRegistrationResponse } from '../creditUnions/registration/CreditUnionRegistrationResponse'
import { fieldInputId } from '../creditUnions/registration/fieldInputId'
import { firstStepWithError } from '../creditUnions/registration/firstStepWithError'
import { mapRegistrationError } from '../creditUnions/registration/mapRegistrationError'
import type { RegistrationField } from '../creditUnions/registration/RegistrationField'
import type { RegistrationFieldErrors } from '../creditUnions/registration/RegistrationFieldErrors'
import type { RegistrationFormValues } from '../creditUnions/registration/RegistrationFormValues'
import {
  ADMINISTRATOR_STEP_INDEX,
  CREDIT_UNION_STEP_INDEX,
  EMPTY_REGISTRATION_VALUES,
  MAIN_BRANCH_STEP_INDEX,
  REGISTRATION_STEPS,
  REVIEW_STEP_INDEX,
} from '../creditUnions/registration/registrationSteps'
import { toRegistrationRequest } from '../creditUnions/registration/toRegistrationRequest'
import { hasRegistrationErrors, validateRegistrationFields } from '../creditUnions/registration/validateRegistrationStep'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import styles from './RegisterCreditUnionPage.module.css'

const ALL_FIELDS = REGISTRATION_STEPS.flatMap((step) => step.fields)
const FIX_FIELDS_MESSAGE = 'Fix the highlighted details, then continue to Review again.'

// Registration form style 1 ("Step by step"), chosen by Ben on 2026-12-05.
export function RegisterCreditUnionPage() {
  const { authorizedRequest } = useAuth()
  const navigate = useNavigate()
  const [stepIndex, setStepIndex] = useState(CREDIT_UNION_STEP_INDEX)
  const [values, setValues] = useState<RegistrationFormValues>(EMPTY_REGISTRATION_VALUES)
  const [errors, setErrors] = useState<RegistrationFieldErrors>({})
  const [formMessage, setFormMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<CreditUnionRegistrationResponse | null>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const hasRenderedRef = useRef(false)

  // Moves focus to the new step's heading so keyboard and screen-reader users start at the top.
  useEffect(() => {
    if (hasRenderedRef.current) {
      stepHeadingRef.current?.focus()
    }
    hasRenderedRef.current = true
  }, [stepIndex])

  const updateField = (field: RegistrationField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => withoutField(current, field))
  }

  const goToStep = (nextStepIndex: number) => {
    setStepIndex(nextStepIndex)
  }

  const continueToNextStep = () => {
    const stepErrors = validateRegistrationFields(values, REGISTRATION_STEPS[stepIndex].fields)
    setErrors(stepErrors)
    if (hasRegistrationErrors(stepErrors)) {
      focusFirstInvalidField(stepErrors)
      return
    }
    setFormMessage(null)
    goToStep(stepIndex + 1)
  }

  const submitRegistration = async () => {
    const allErrors = validateRegistrationFields(values, ALL_FIELDS)
    if (hasRegistrationErrors(allErrors)) {
      setErrors(allErrors)
      setFormMessage(FIX_FIELDS_MESSAGE)
      goToStep(firstStepWithError(allErrors))
      return
    }
    setIsSubmitting(true)
    setFormMessage(null)
    try {
      setResult(await registerCreditUnion(authorizedRequest, toRegistrationRequest(values)))
    } catch (error) {
      handleSubmitError(error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitError = (error: unknown) => {
    console.warn('Registering the credit union failed', error)
    if (error instanceof SessionExpiredError) {
      // The route guard sends the user to sign in; nothing was saved, so they can start again.
      return
    }
    const failure = mapRegistrationError(error)
    setErrors(failure.fieldErrors)
    if (hasRegistrationErrors(failure.fieldErrors)) {
      setFormMessage(failure.formMessage ?? FIX_FIELDS_MESSAGE)
      goToStep(firstStepWithError(failure.fieldErrors))
      return
    }
    setFormMessage(failure.formMessage)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (stepIndex === REVIEW_STEP_INDEX) {
      void submitRegistration()
      return
    }
    continueToNextStep()
  }

  if (result !== null) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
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
    <div className={styles.page}>
      <Link to={ROUTE_PATHS.creditUnions} className={styles.backLink}>
        Back to credit unions
      </Link>
      <div className={styles.card}>
        <h1 className={styles.title}>Register credit union</h1>
        <RegistrationStepper currentStepIndex={stepIndex} />

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2 ref={stepHeadingRef} className={styles.stepTitle} tabIndex={-1}>
            {REGISTRATION_STEPS[stepIndex].title}
          </h2>

          {formMessage !== null && (
            <p className={styles.formMessage} role="alert">
              {formMessage}
            </p>
          )}

          {stepIndex === CREDIT_UNION_STEP_INDEX && (
            <CreditUnionStep values={values} errors={errors} onChange={updateField} />
          )}
          {stepIndex === ADMINISTRATOR_STEP_INDEX && (
            <AdministratorStep values={values} errors={errors} onChange={updateField} />
          )}
          {stepIndex === MAIN_BRANCH_STEP_INDEX && (
            <MainBranchStep values={values} errors={errors} onChange={updateField} />
          )}
          {stepIndex === REVIEW_STEP_INDEX && <ReviewStep values={values} onEditStep={goToStep} />}

          <div className={styles.actions}>
            {stepIndex === CREDIT_UNION_STEP_INDEX ? (
              <Link to={ROUTE_PATHS.creditUnions} className={controls.secondaryButton}>
                Cancel
              </Link>
            ) : (
              <button
                type="button"
                className={controls.secondaryButton}
                onClick={() => goToStep(stepIndex - 1)}
                disabled={isSubmitting}
              >
                Back
              </button>
            )}
            <button type="submit" className={controls.primaryButton} disabled={isSubmitting} aria-busy={isSubmitting}>
              {submitLabel(stepIndex, isSubmitting)}
            </button>
          </div>
          {stepIndex === REVIEW_STEP_INDEX && (
            <p className={styles.waitNote}>
              {isSubmitting
                ? 'Setting up the administrator on the credit union’s server. This can take up to 30 seconds.'
                : 'Registering contacts the credit union’s server, so it can take up to 30 seconds.'}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

function submitLabel(stepIndex: number, isSubmitting: boolean): string {
  if (stepIndex !== REVIEW_STEP_INDEX) {
    return 'Continue'
  }
  return isSubmitting ? 'Registering…' : 'Register credit union'
}

function withoutField(errors: RegistrationFieldErrors, field: RegistrationField): RegistrationFieldErrors {
  if (errors[field] === undefined) {
    return errors
  }
  const remaining = { ...errors }
  delete remaining[field]
  return remaining
}

function focusFirstInvalidField(errors: RegistrationFieldErrors) {
  const firstInvalid = ALL_FIELDS.find((field) => errors[field] !== undefined)
  if (firstInvalid !== undefined) {
    document.getElementById(fieldInputId(firstInvalid))?.focus()
  }
}
