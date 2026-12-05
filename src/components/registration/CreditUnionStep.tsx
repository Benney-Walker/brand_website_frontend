import type { RegistrationStepFieldsProps } from './RegistrationStepFieldsProps'
import { TextField } from './TextField'
import styles from './RegistrationSteps.module.css'

export function CreditUnionStep({ values, errors, onChange }: RegistrationStepFieldsProps) {
  return (
    <div className={styles.fields}>
      <TextField
        field="creditUnion.name"
        label="Credit union name"
        value={values['creditUnion.name']}
        error={errors['creditUnion.name']}
        onChange={onChange}
        autoComplete="organization"
      />
      <TextField
        field="creditUnion.backendBaseUrl"
        label="Server address"
        hint="The credit union's own backend. The Cash Client apps connect to it. Starts with https://."
        value={values['creditUnion.backendBaseUrl']}
        error={errors['creditUnion.backendBaseUrl']}
        onChange={onChange}
        type="url"
        inputMode="url"
        autoComplete="off"
      />
    </div>
  )
}
