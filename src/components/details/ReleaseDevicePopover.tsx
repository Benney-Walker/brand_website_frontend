import { type KeyboardEvent, useEffect, useId, useRef, useState } from 'react'
import { ApiError } from '../../api/ApiError'
import { SessionExpiredError } from '../../auth/SessionExpiredError'
import { useAuth } from '../../auth/useAuth'
import { actionErrorMessage } from '../../creditUnions/actionErrorMessage'
import { releaseDevice } from '../../devices/deviceApi'
import type { ReleaseDevicePopoverProps } from './ReleaseDevicePopoverProps'
import styles from './ReleaseDevicePopover.module.css'

const HTTP_CONFLICT = 409
const ALREADY_RELEASED_MESSAGE = 'It was already released. Reload the page to see the latest.'

// Release C ("A small pop-up by the button"), chosen by Ben on 2026-12-22. It opens next to
// the Release button; Escape or a click outside closes it.
export function ReleaseDevicePopover({ device, onClose, onReleased }: ReleaseDevicePopoverProps) {
  const { authorizedRequest } = useAuth()
  const titleId = useId()
  const popoverRef = useRef<HTMLDivElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [isReleasing, setIsReleasing] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    cancelRef.current?.focus()
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (!popoverRef.current?.contains(event.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [onClose])

  const release = async () => {
    setIsReleasing(true)
    setErrorMessage(null)
    try {
      onReleased(await releaseDevice(authorizedRequest, device.id))
    } catch (error) {
      console.warn('Releasing the device failed', error)
      if (!(error instanceof SessionExpiredError)) {
        setErrorMessage(isAlreadyReleased(error) ? ALREADY_RELEASED_MESSAGE : actionErrorMessage(error))
      }
      setIsReleasing(false)
    }
  }

  const closeOnEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && !isReleasing) {
      event.preventDefault()
      onClose()
    }
  }

  return (
    <div ref={popoverRef} role="dialog" aria-labelledby={titleId} className={styles.popover} onKeyDown={closeOnEscape}>
      <h3 id={titleId} className={styles.title}>
        Release {device.deviceName}?
      </h3>
      <p className={styles.text}>
        Its app shows the setup screen within about 30 minutes, or when it next starts. Its history stays here.
      </p>
      {errorMessage !== null && (
        <p className={styles.error} role="alert">
          {errorMessage}
        </p>
      )}
      <div className={styles.actions}>
        <button ref={cancelRef} type="button" className={styles.cancel} onClick={onClose} disabled={isReleasing}>
          Cancel
        </button>
        <button
          type="button"
          className={styles.release}
          onClick={() => void release()}
          disabled={isReleasing}
          aria-busy={isReleasing}
        >
          {isReleasing ? 'Releasing…' : 'Release'}
        </button>
      </div>
    </div>
  )
}

function isAlreadyReleased(error: unknown): boolean {
  return error instanceof ApiError && error.status === HTTP_CONFLICT
}
