import type { RegistrationStepFieldsProps } from './RegistrationStepFieldsProps'
import { TextField } from './TextField'
import styles from './RegistrationSteps.module.css'

export function CreditUnionStep({ values, errors, onChange }: RegistrationStepFieldsProps) {
  return (
    <div className={styles.fields}>
      <TextField
        field="creditUnion.unionName"
        label="Name"
        value={values['creditUnion.unionName']}
        error={errors['creditUnion.unionName']}
        onChange={onChange}
        autoComplete="organization"
      />
      <TextField
        field="creditUnion.backendBaseUrl"
        label="Server address"
        hint="Its own server, which the Cash Client apps connect to. Starts with https://."
        value={values['creditUnion.backendBaseUrl']}
        error={errors['creditUnion.backendBaseUrl']}
        onChange={onChange}
        type="url"
        inputMode="url"
        autoComplete="off"
      />
      <TextField
        field="creditUnion.passwordResetUrl"
        label="Password reset website"
        hint="Where its staff reset a forgotten password. The desktop app opens it from “Forgot password?”."
        value={values['creditUnion.passwordResetUrl']}
        error={errors['creditUnion.passwordResetUrl']}
        onChange={onChange}
        type="url"
        inputMode="url"
        autoComplete="off"
      />
      <div className={styles.columns}>
        <TextField
          field="creditUnion.mainBranchName"
          label="Main branch name"
          value={values['creditUnion.mainBranchName']}
          error={errors['creditUnion.mainBranchName']}
          onChange={onChange}
          autoComplete="off"
        />
        <TextField
          field="mainBranch.location"
          label="Main branch location"
          hint="Town and region, for example Tarkwa, Western Region."
          value={values['mainBranch.location']}
          error={errors['mainBranch.location']}
          onChange={onChange}
          autoComplete="off"
        />
      </div>
    </div>
  )
}
