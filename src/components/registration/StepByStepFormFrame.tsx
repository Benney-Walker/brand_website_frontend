import { Link } from 'react-router'
import controls from '../../styles/controls.module.css'
import { RegistrationStepper } from './RegistrationStepper'
import type { StepByStepFormFrameProps } from './StepByStepFormFrameProps'
import styles from './StepByStepFormFrame.module.css'

// Registration C ("Steps down the side"), chosen by Ben on 2026-12-22.
export function StepByStepFormFrame({
  title,
  steps,
  form,
  exitPath,
  exitLabel,
  submitLabel,
  reviewNote,
  children,
}: StepByStepFormFrameProps) {
  const { stepIndex, isReviewStep, formMessage, isSubmitting, stepHeadingRef, goToStep, handleSubmit } = form

  return (
    <div className={styles.page}>
      <div className={styles.heading}>
        <Link to={exitPath} className={styles.backLink}>
          {exitLabel}
        </Link>
        <h1 className={styles.title}>{title}</h1>
      </div>
      <div className={styles.layout}>
        <div className={styles.steps}>
          <RegistrationStepper steps={steps} currentStepIndex={stepIndex} />
        </div>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <h2 ref={stepHeadingRef} className={styles.stepTitle} tabIndex={-1}>
            {steps[stepIndex].title}
          </h2>

          {formMessage !== null && (
            <p className={styles.formMessage} role="alert">
              {formMessage}
            </p>
          )}

          {children}

          <div className={styles.actions}>
            {stepIndex === 0 ? (
              <Link to={exitPath} className={controls.secondaryButton}>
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
              {buttonLabel(isReviewStep, isSubmitting, submitLabel, steps[stepIndex + 1]?.title)}
            </button>
          </div>
          {isReviewStep && <p className={styles.waitNote}>{reviewNote}</p>}
        </form>
      </div>
    </div>
  )
}

function buttonLabel(isReviewStep: boolean, isSubmitting: boolean, submitLabel: string, nextTitle: string | undefined): string {
  if (!isReviewStep) {
    return nextTitle === undefined ? 'Continue' : `Next: ${nextTitle}`
  }
  return isSubmitting ? 'Saving…' : submitLabel
}
