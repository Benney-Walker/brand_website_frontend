import { REGISTRATION_STEPS } from '../../creditUnions/registration/registrationSteps'
import type { RegistrationStepperProps } from './RegistrationStepperProps'
import styles from './RegistrationStepper.module.css'

export function RegistrationStepper({ currentStepIndex }: RegistrationStepperProps) {
  return (
    <ol className={styles.stepper} aria-label="Registration steps">
      {REGISTRATION_STEPS.map((step, index) => (
        <li
          key={step.title}
          className={stepClassName(index, currentStepIndex)}
          aria-current={index === currentStepIndex ? 'step' : undefined}
        >
          <span className={styles.bar} aria-hidden="true" />
          <span className={styles.label}>
            {index + 1}. {step.title}
          </span>
        </li>
      ))}
    </ol>
  )
}

function stepClassName(index: number, currentStepIndex: number): string {
  if (index < currentStepIndex) {
    return `${styles.step} ${styles.done}`
  }
  if (index === currentStepIndex) {
    return `${styles.step} ${styles.current}`
  }
  return styles.step
}
