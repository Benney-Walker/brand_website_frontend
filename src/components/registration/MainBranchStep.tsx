import type { RegistrationStepFieldsProps } from './RegistrationStepFieldsProps'
import { TextField } from './TextField'
import styles from './RegistrationSteps.module.css'

export function MainBranchStep({ values, errors, onChange }: RegistrationStepFieldsProps) {
  return (
    <div className={styles.fields}>
      <p className={styles.note}>The administrator is placed in this branch. The administrator can add more branches later.</p>
      <TextField
        field="mainBranch.name"
        label="Branch name"
        value={values['mainBranch.name']}
        error={errors['mainBranch.name']}
        onChange={onChange}
        autoComplete="off"
      />
      <TextField
        field="mainBranch.location"
        label="Location"
        hint="Town and region, for example Tarkwa, Western Region."
        value={values['mainBranch.location']}
        error={errors['mainBranch.location']}
        onChange={onChange}
        autoComplete="off"
      />
    </div>
  )
}
