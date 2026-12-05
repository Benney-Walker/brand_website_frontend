import { Link } from 'react-router'
import controls from '../../styles/controls.module.css'
import { RegistrationStepper } from './RegistrationStepper'
import type { StepByStepFormFrameProps } from './StepByStepFormFrameProps'
import styles from './StepByStepFormFrame.module.css'

export function StepByStepFormFrame({
  title,
  steps,
  form,
  exitPath,
  exitLabel,
  submitLabel,
  children,
}: StepByStepFormFrameProps) {
  const { stepIndex, isReviewStep, formMessage, isSubmitting, stepHeadingRef, goToStep, handleSubmit } = form

  return (
    <div className={styles.page}>
      <Link to={exitPath} className={styles.backLink}>
        {exitLabel}
      </Link>
      <div className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <RegistrationStepper steps={steps} currentStepIndex={stepIndex} />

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
              {buttonLabel(isReviewStep, isSubmitting, submitLabel)}
            </button>
          </div>
          {isReviewStep && (
            <p className={styles.waitNote}>
              {isSubmitting
                ? 'Setting up the administrator on the credit union’s server. This can take up to 30 seconds.'
                : 'This contacts the credit union’s server, so it can take up to 30 seconds.'}
            </p>
          )}
        </form>
      </div>
    </div>
  )
}

function buttonLabel(isReviewStep: boolean, isSubmitting: boolean, submitLabel: string): string {
  if (!isReviewStep) {
    return 'Continue'
  }
  return isSubmitting ? 'Saving…' : submitLabel
}
