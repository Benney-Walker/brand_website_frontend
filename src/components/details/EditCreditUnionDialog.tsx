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

const NAME_FIELD: RegistrationField = 'creditUnion.name'
const URL_FIELD: RegistrationField = 'creditUnion.backendBaseUrl'

export function EditCreditUnionDialog({ creditUnion, onClose, onSaved }: EditCreditUnionDialogProps) {
  const { authorizedRequest } = useAuth()
  const [name, setName] = useState(creditUnion.name)
  const [backendBaseUrl, setBackendBaseUrl] = useState(creditUnion.backendBaseUrl)
  const [errors, setErrors] = useState<RegistrationFieldErrors>({})
  const [formMessage, setFormMessage] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const updateField = (field: RegistrationField, value: string) => {
    if (field === NAME_FIELD) {
      setName(value)
    } else {
      setBackendBaseUrl(value)
    }
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const save = async () => {
    setIsSaving(true)
    setFormMessage(null)
    try {
      const saved = await updateCreditUnion(authorizedRequest, creditUnion.id, {
        name: name.trim(),
        backendBaseUrl: backendBaseUrl.trim(),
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
    const fieldErrors = validateFields(name, backendBaseUrl)
    setErrors(fieldErrors)
    if (hasRegistrationErrors(fieldErrors)) {
      const firstInvalid = fieldErrors[NAME_FIELD] === undefined ? URL_FIELD : NAME_FIELD
      document.getElementById(fieldInputId(firstInvalid))?.focus()
      return
    }
    void save()
  }

  return (
    <Dialog title="Edit credit union" onClose={onClose} isDismissible={!isSaving}>
      <form className={styles.body} onSubmit={handleSubmit} noValidate>
        {formMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {formMessage}
          </p>
        )}
        <TextField field={NAME_FIELD} label="Credit union name" value={name} error={errors[NAME_FIELD]} onChange={updateField} />
        <TextField
          field={URL_FIELD}
          label="Server address"
          hint="Devices already set up switch to a new address the next time they start."
          type="url"
          inputMode="url"
          value={backendBaseUrl}
          error={errors[URL_FIELD]}
          onChange={updateField}
          autoComplete="off"
        />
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

function validateFields(name: string, backendBaseUrl: string): RegistrationFieldErrors {
  const errors: Partial<Record<RegistrationField, string>> = {}
  const nameError = validateRegistrationField(NAME_FIELD, name)
  const urlError = validateRegistrationField(URL_FIELD, backendBaseUrl)
  if (nameError !== undefined) {
    errors[NAME_FIELD] = nameError
  }
  if (urlError !== undefined) {
    errors[URL_FIELD] = urlError
  }
  return errors
}
