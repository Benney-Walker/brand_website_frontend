import { useState } from 'react'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { releaseDevice } from '../../devices/deviceApi'
import { platformLabel } from '../../devices/platformLabel'
import { shortenDeviceId } from '../../devices/shortenDeviceId'
import controls from '../../styles/controls.module.css'
import { Dialog } from '../Dialog'
import type { ReleaseDeviceDialogProps } from './ReleaseDeviceDialogProps'
import styles from './DialogContent.module.css'

export function ReleaseDeviceDialog({ device, creditUnionName, onClose, onReleased }: ReleaseDeviceDialogProps) {
  const { authorizedRequest } = useAuth()
  const [isReleasing, setIsReleasing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const release = async () => {
    setIsReleasing(true)
    setErrorMessage(null)
    try {
      onReleased(await releaseDevice(authorizedRequest, device.id))
    } catch (error) {
      console.warn('Releasing the device failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(actionErrorMessage(error))
      }
      setIsReleasing(false)
    }
  }

  return (
    <Dialog title="Release this device?" onClose={onClose} isDismissible={!isReleasing}>
      <div className={styles.body}>
        <p className={styles.text}>
          {platformLabel(device.platform)} device <strong>{shortenDeviceId(device.deviceId)}</strong> will be
          disconnected from {creditUnionName}. Its app shows the setup screen within about 30 minutes, or when it next
          starts, and can then be set up for any credit union.
        </p>
        {errorMessage !== null && (
          <p className={styles.formMessage} role="alert">
            {errorMessage}
          </p>
        )}
        <div className={styles.actions}>
          <button type="button" className={controls.secondaryButton} onClick={onClose} disabled={isReleasing}>
            Cancel
          </button>
          <button
            type="button"
            className={styles.dangerButton}
            onClick={() => void release()}
            disabled={isReleasing}
            aria-busy={isReleasing}
          >
            {isReleasing ? 'Releasing…' : 'Release device'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
