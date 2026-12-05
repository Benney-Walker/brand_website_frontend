import { useState } from 'react'
import controls from '../styles/controls.module.css'
import type { CopyState } from './registration/CopyState'
import type { SetupCodeCardProps } from './SetupCodeCardProps'
import styles from './SetupCodeCard.module.css'

export function SetupCodeCard({ setupCode }: SetupCodeCardProps) {
  const [copyState, setCopyState] = useState<CopyState>('idle')

  const copySetupCode = async () => {
    try {
      await navigator.clipboard.writeText(setupCode)
      setCopyState('copied')
    } catch (error) {
      console.warn('Copying the setup code failed', error)
      setCopyState('failed')
    }
  }

  return (
    <section className={styles.codeCard} aria-label="Setup code">
      <p className={styles.codeLabel}>Setup code</p>
      <p className={styles.code}>{setupCode}</p>
      <button type="button" className={controls.secondaryButton} onClick={copySetupCode}>
        {copyState === 'copied' ? 'Copied' : 'Copy code'}
      </button>
      <p className={styles.copyStatus} role="status">
        {copyState === 'failed' ? 'Couldn’t copy automatically. Select the code and copy it.' : ''}
      </p>
      <p className={styles.warning}>
        Save this code now. It won't be shown again. The credit union's staff enter it in the Cash Client apps to
        connect them to this credit union. If it's lost, a new code can be issued.
      </p>
    </section>
  )
}
