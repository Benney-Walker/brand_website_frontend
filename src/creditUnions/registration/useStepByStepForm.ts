import { type FormEvent, useEffect, useRef, useState } from 'react'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { fieldInputId } from './fieldInputId'
import { firstStepWithError } from './firstStepWithError'
import { mapRegistrationError } from './mapRegistrationError'
import type { RegistrationField } from './RegistrationField'
import type { RegistrationFieldErrors } from './RegistrationFieldErrors'
import type { RegistrationFormValues } from './RegistrationFormValues'
import type { RegistrationStep } from './RegistrationStep'
import { EMPTY_REGISTRATION_VALUES } from './registrationSteps'
import type { UseStepByStepFormResult } from './UseStepByStepFormResult'
import { hasRegistrationErrors, validateRegistrationFields } from './validateRegistrationStep'

const FIX_FIELDS_MESSAGE = 'Fix the highlighted details, then continue to Review again.'

// The step-by-step flow chosen by Ben: validate each step before moving on, submit from the
// last (review) step, and send the admin back to the step a server error points at.
export function useStepByStepForm<TResult>(
  steps: readonly RegistrationStep[],
  submit: (values: RegistrationFormValues) => Promise<TResult>,
): UseStepByStepFormResult<TResult> {
  const [stepIndex, setStepIndex] = useState(0)
  const [values, setValues] = useState<RegistrationFormValues>(EMPTY_REGISTRATION_VALUES)
  const [errors, setErrors] = useState<RegistrationFieldErrors>({})
  const [formMessage, setFormMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<TResult | null>(null)
  const stepHeadingRef = useRef<HTMLHeadingElement>(null)
  const hasRenderedRef = useRef(false)
  const reviewStepIndex = steps.length - 1
  const allFields = steps.flatMap((step) => step.fields)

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

  const continueToNextStep = () => {
    const stepErrors = validateRegistrationFields(values, steps[stepIndex].fields)
    setErrors(stepErrors)
    if (hasRegistrationErrors(stepErrors)) {
      focusFirstInvalidField(allFields, stepErrors)
      return
    }
    setFormMessage(null)
    setStepIndex(stepIndex + 1)
  }

  const showFailure = (fieldErrors: RegistrationFieldErrors, message: string | null) => {
    setErrors(fieldErrors)
    if (hasRegistrationErrors(fieldErrors)) {
      setFormMessage(message ?? FIX_FIELDS_MESSAGE)
      setStepIndex(firstStepWithError(steps, fieldErrors))
      return
    }
    setFormMessage(message)
  }

  const submitAll = async () => {
    const allErrors = validateRegistrationFields(values, allFields)
    if (hasRegistrationErrors(allErrors)) {
      showFailure(allErrors, FIX_FIELDS_MESSAGE)
      return
    }
    setIsSubmitting(true)
    setFormMessage(null)
    try {
      setResult(await submit(values))
    } catch (error) {
      console.warn('Submitting the form failed', error)
      // On an expired session the route guard shows the login; nothing was saved.
      if (!(error instanceof SessionExpiredError)) {
        const failure = mapRegistrationError(error)
        showFailure(failure.fieldErrors, failure.formMessage)
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (stepIndex === reviewStepIndex) {
      void submitAll()
      return
    }
    continueToNextStep()
  }

  return {
    stepIndex,
    isReviewStep: stepIndex === reviewStepIndex,
    values,
    errors,
    formMessage,
    isSubmitting,
    result,
    stepHeadingRef,
    updateField,
    goToStep: setStepIndex,
    handleSubmit,
  }
}

function withoutField(errors: RegistrationFieldErrors, field: RegistrationField): RegistrationFieldErrors {
  if (errors[field] === undefined) {
    return errors
  }
  const remaining = { ...errors }
  delete remaining[field]
  return remaining
}

function focusFirstInvalidField(fields: readonly RegistrationField[], errors: RegistrationFieldErrors) {
  const firstInvalid = fields.find((field) => errors[field] !== undefined)
  if (firstInvalid !== undefined) {
    document.getElementById(fieldInputId(firstInvalid))?.focus()
  }
}
