import { formatDate } from '../../creditUnions/formatDate'
import {
  ADMINISTRATOR_STEP_INDEX,
  CREDIT_UNION_STEP_INDEX,
  MAIN_BRANCH_STEP_INDEX,
} from '../../creditUnions/registration/registrationSteps'
import { administratorFullName } from '../../creditUnions/registration/administratorFullName'
import { ReviewItem } from './ReviewItem'
import { ReviewSection } from './ReviewSection'
import type { ReviewStepProps } from './ReviewStepProps'
import styles from './ReviewStep.module.css'

export function ReviewStep({ values, onEditStep }: ReviewStepProps) {
  return (
    <div className={styles.review}>
      <ReviewSection title="Credit union" onEdit={() => onEditStep(CREDIT_UNION_STEP_INDEX)}>
        <ReviewItem label="Name" value={values['creditUnion.name'].trim()} />
        <ReviewItem label="Server address" value={values['creditUnion.backendBaseUrl'].trim()} />
      </ReviewSection>
      <ReviewSection title="Administrator" onEdit={() => onEditStep(ADMINISTRATOR_STEP_INDEX)}>
        <ReviewItem label="Name" value={administratorFullName(values)} />
        <ReviewItem label="Date of birth" value={formatDate(values['administrator.dateOfBirth'])} />
        <ReviewItem label="Phone" value={values['administrator.phoneNumber'].trim()} />
        <ReviewItem label="Email" value={values['administrator.email'].trim()} />
        <ReviewItem label="Address" value={values['administrator.residentialAddress'].trim()} />
      </ReviewSection>
      <ReviewSection title="Main branch" onEdit={() => onEditStep(MAIN_BRANCH_STEP_INDEX)}>
        <ReviewItem label="Name" value={values['mainBranch.name'].trim()} />
        <ReviewItem label="Location" value={values['mainBranch.location'].trim()} />
      </ReviewSection>
      <p className={styles.smsNote}>
        The administrator will get an SMS with their staff ID and a link to set their password.
      </p>
    </div>
  )
}

