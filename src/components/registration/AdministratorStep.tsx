import { useState } from 'react'
import type { RegistrationStepFieldsProps } from './RegistrationStepFieldsProps'
import { TextField } from './TextField'
import styles from './RegistrationSteps.module.css'

const ISO_DATE_LENGTH = 10

export function AdministratorStep({ values, errors, onChange }: RegistrationStepFieldsProps) {
  // Read once when the step opens; the date doesn't need to change while the form is filled in.
  const [today] = useState(todayAsIsoDate)

  return (
    <div className={styles.fields}>
      <p className={styles.note}>The person registering the credit union becomes its first administrator.</p>
      <div className={styles.columns}>
        <TextField
          field="administrator.firstName"
          label="First name"
          value={values['administrator.firstName']}
          error={errors['administrator.firstName']}
          onChange={onChange}
          autoComplete="off"
        />
        <TextField
          field="administrator.middleName"
          label="Middle name"
          isOptional
          value={values['administrator.middleName']}
          error={errors['administrator.middleName']}
          onChange={onChange}
          autoComplete="off"
        />
      </div>
      <div className={styles.columns}>
        <TextField
          field="administrator.lastName"
          label="Last name"
          value={values['administrator.lastName']}
          error={errors['administrator.lastName']}
          onChange={onChange}
          autoComplete="off"
        />
        <TextField
          field="administrator.dateOfBirth"
          label="Date of birth"
          type="date"
          max={today}
          value={values['administrator.dateOfBirth']}
          error={errors['administrator.dateOfBirth']}
          onChange={onChange}
        />
      </div>
      <div className={styles.columns}>
        <TextField
          field="administrator.phoneNumber"
          label="Phone number"
          hint="Their staff ID is sent here by SMS."
          type="tel"
          inputMode="tel"
          value={values['administrator.phoneNumber']}
          error={errors['administrator.phoneNumber']}
          onChange={onChange}
          autoComplete="off"
        />
        <TextField
          field="administrator.email"
          label="Email"
          hint="Used to contact them about the credit union."
          type="email"
          inputMode="email"
          value={values['administrator.email']}
          error={errors['administrator.email']}
          onChange={onChange}
          autoComplete="off"
        />
      </div>
      <TextField
        field="administrator.residentialAddress"
        label="Residential address"
        value={values['administrator.residentialAddress']}
        error={errors['administrator.residentialAddress']}
        onChange={onChange}
        autoComplete="off"
      />
    </div>
  )
}

function todayAsIsoDate(): string {
  return new Date().toISOString().slice(0, ISO_DATE_LENGTH)
}
