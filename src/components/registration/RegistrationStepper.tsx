import type { RegistrationStepperProps } from './RegistrationStepperProps'
import styles from './RegistrationStepper.module.css'

// Registration C ("Steps down the side"): a tick for finished steps, the current one in royal.
export function RegistrationStepper({ steps, currentStepIndex }: RegistrationStepperProps) {
  return (
    <ol className={styles.stepper} aria-label="Steps">
      {steps.map((step, index) => {
        const isDone = index < currentStepIndex
        const isCurrent = index === currentStepIndex
        return (
          <li key={step.title} className={stepClassName(isDone, isCurrent)} aria-current={isCurrent ? 'step' : undefined}>
            <span className={styles.marker} aria-hidden="true">
              {isDone ? (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              ) : (
                index + 1
              )}
            </span>
            <span className={styles.text}>
              <span className={styles.title}>
                {step.title}
                {isDone && <span className={styles.doneNote}> (done)</span>}
              </span>
              <span className={styles.description}>{step.description}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function stepClassName(isDone: boolean, isCurrent: boolean): string {
  if (isDone) {
    return `${styles.step} ${styles.done}`
  }
  return isCurrent ? `${styles.step} ${styles.current}` : styles.step
}
