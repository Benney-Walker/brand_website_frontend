import { formatDate } from '../../creditUnions/formatDate'
import { administratorFullName } from '../../creditUnions/registration/administratorFullName'
import { genderLabel } from './genderLabel'
import { ReviewItem } from './ReviewItem'
import { ReviewSection } from './ReviewSection'
import type { ReviewStepProps } from './ReviewStepProps'
import styles from './ReviewStep.module.css'

export function ReviewStep({ values, onEditSection }: ReviewStepProps) {
  return (
    <div className={styles.review}>
      <ReviewSection title="Credit union" onEdit={() => onEditSection('creditUnion')}>
        <ReviewItem label="Name" value={values['creditUnion.unionName'].trim()} />
        <ReviewItem label="Server address" value={values['creditUnion.backendBaseUrl'].trim()} />
        <ReviewItem label="Password reset website" value={values['creditUnion.passwordResetUrl'].trim()} />
        <ReviewItem
          label="Main branch"
          value={`${values['creditUnion.mainBranchName'].trim()}, in ${values['mainBranch.location'].trim()}`}
        />
      </ReviewSection>
      <ReviewSection title="Administrator" onEdit={() => onEditSection('administrator')}>
        <ReviewItem label="Name" value={administratorFullName(values)} />
        <ReviewItem
          label="Date of birth, gender"
          value={`${formatDate(values['administrator.dateOfBirth'])}, ${genderLabel(values['administrator.gender'])}`}
        />
        <ReviewItem label="Phone" value={values['administrator.phoneNumber'].trim()} />
        <ReviewItem label="Email" value={values['administrator.email'].trim()} />
        <ReviewItem label="Address" value={values['administrator.residentialAddress'].trim()} />
      </ReviewSection>
    </div>
  )
}
