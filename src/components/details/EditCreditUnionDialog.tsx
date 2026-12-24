import { type FormEvent, useState } from 'react'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { updateCreditUnion } from '../../creditUnions/creditUnionApi'
import { mapEditError } from '../../creditUnions/mapEditError'
import { fieldInputId } from '../../creditUnions/registration/fieldInputId'
import type { RegistrationField } from '../../creditUnions/registration/RegistrationField'
import type { RegistrationFieldErrors } from '../../creditUnions/registration/RegistrationFieldErrors'
import { hasRegistrationErrors } from '../../creditUnions/registration/validateRegistrationStep'
import { validateRegistrationField } from '../../creditUnions/registration/validateRegistrationField'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import { TextField } from '../registration/TextField'
import type { EditCreditUnionDialogProps } from './EditCreditUnionDialogProps'
import styles from './DialogContent.module.css'

const NAME_FIELD: RegistrationField = 'creditUnion.unionName'
const BRANCH_FIELD: RegistrationField = 'creditUnion.mainBranchName'
const URL_FIELD: RegistrationField = 'creditUnion.backendBaseUrl'
const RESET_URL_FIELD: RegistrationField = 'creditUnion.passwordResetUrl'
const EDITED_FIELDS: readonly RegistrationField[] = [NAME_FIELD, BRANCH_FIELD, URL_FIELD, RESET_URL_FIELD]

// Edit A ("A dialog"), chosen by Ben on 2026-12-22.
export function EditCreditUnionDialog({ creditUnion, onClose, onSaved }: EditCreditUnionDialogProps) {
  const { authorizedRequest } = useAuth()
  const [values, setValues] = useState<Readonly<Record<string, string>>>({
    [NAME_FIELD]: creditUnion.name,
    [BRANCH_FIELD]: creditUnion.mainBranchName,
    [URL_FIELD]: creditUnion.backendBaseUrl,
    // Empty for a credit union registered before the field existed: the backend needs it now.
    [RESET_URL_FIELD]: creditUnion.passwordResetUrl ?? '',
  })
  const [errors, setErrors] = useState<RegistrationFieldErrors>({})
  const [formMessage, setFormMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const updateField = (field: RegistrationField, value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const save = async () => {
    setIsSaving(true)
    setFormMessage(null)
    try {
      const saved = await updateCreditUnion(authorizedRequest, creditUnion.id, {
        unionName: values[NAME_FIELD].trim(),
        mainBranchName: values[BRANCH_FIELD].trim(),
        backendBaseUrl: values[URL_FIELD].trim(),
        passwordResetUrl: values[RESET_URL_FIELD].trim(),
      })
      onSaved(saved)
    } catch (error) {
      console.warn('Saving the credit union failed', error)
      if (!(error instanceof SessionExpiredError)) {
        const failure = mapEditError(error)
        setErrors(failure.fieldErrors)
        setFormMessage(failure.formMessage)
      }
      setIsSaving(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const fieldErrors = validateFields(values)
    setErrors(fieldErrors)
    if (hasRegistrationErrors(fieldErrors)) {
      const firstInvalid = EDITED_FIELDS.find((field) => fieldErrors[field] !== undefined)
      if (firstInvalid !== undefined) {
        document.getElementById(fieldInputId(firstInvalid))?.focus()
      }
      return
    }
    void save()
  }

  return (
    <Dialog title={`Edit ${creditUnion.name}`} onClose={onClose} isDismissible={!isSaving}>
      <form className={styles.body} onSubmit={handleSubmit} noValidate>
        {formMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {formMessage}
          </p>
        )}
        <TextField field={NAME_FIELD} label="Name" value={values[NAME_FIELD]} error={errors[NAME_FIELD]} onChange={updateField} />
        <TextField
          field={BRANCH_FIELD}
          label="Main branch name"
          value={values[BRANCH_FIELD]}
          error={errors[BRANCH_FIELD]}
          onChange={updateField}
          autoComplete="off"
        />
        <TextField
          field={URL_FIELD}
          label="Server address"
          hint="Must start with https://."
          type="url"
          inputMode="url"
          value={values[URL_FIELD]}
          error={errors[URL_FIELD]}
          onChange={updateField}
          autoComplete="off"
        />
        <TextField
          field={RESET_URL_FIELD}
          label="Password reset website"
          hint="Must start with https://. The desktop app opens it from “Forgot password?”."
          type="url"
          inputMode="url"
          value={values[RESET_URL_FIELD]}
          error={errors[RESET_URL_FIELD]}
          onChange={updateField}
          autoComplete="off"
        />
        <p className={styles.note}>
          Phones and computers already set up pick up a new name or web address at their next check, within about 30
          minutes.
        </p>
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isSaving}>
            Cancel
          </button>
          <button type="submit" className={controls.primaryButton} disabled={isSaving} aria-busy={isSaving}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}

function validateFields(values: Readonly<Record<string, string>>): RegistrationFieldErrors {
  const errors: Partial<Record<RegistrationField, string>> = {}
  for (const field of EDITED_FIELDS) {
    const error = validateRegistrationField(field, values[field])
    if (error !== undefined) {
      errors[field] = error
    }
  }
  return errors
}
