import { type SyntheticEvent, useEffect, useId, useRef } from 'react'
import type { DialogProps } from './DialogProps'
import styles from './Dialog.module.css'

// The native <dialog> traps focus, makes the page behind it inert and returns focus on close.
// It opens when mounted, so parents mount it to open and unmount it to close; that also gives
// every opening fresh state.
export function Dialog({ title, onClose, isDismissible, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (dialog !== null && !dialog.open) {
      dialog.showModal()
    }
    return () => {
      dialog?.close()
    }
  }, [])

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    // Escape: React decides whether the dialog closes, so its state never disagrees with the DOM.
    event.preventDefault()
    if (isDismissible) {
      onClose()
    }
  }

  return (
    <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onCancel={handleCancel}>
      <h2 id={titleId} className={styles.title}>
        {title}
      </h2>
      {children}
    </dialog>
  )
}
