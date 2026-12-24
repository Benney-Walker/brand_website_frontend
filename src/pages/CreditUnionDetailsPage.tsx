import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ActivateCreditUnionDialog } from '../components/details/ActivateCreditUnionDialog'
import { DeactivateCreditUnionDialog } from '../components/details/DeactivateCreditUnionDialog'
import { DeactivatedBar } from '../components/details/DeactivatedBar'
import { MissedChangeStrip } from '../components/details/MissedChangeStrip'
import { DevicesSection } from '../components/details/DevicesSection'
import { EditCreditUnionDialog } from '../components/details/EditCreditUnionDialog'
import { FactsStrip } from '../components/details/FactsStrip'
import { MoreMenu } from '../components/details/MoreMenu'
import type { MoreMenuItem } from '../components/details/MoreMenuItem'
import { NewSetupCodeDialog } from '../components/details/NewSetupCodeDialog'
import type { OpenDialog } from '../components/details/OpenDialog'
import { StatusBadge } from '../components/StatusBadge'
import type { CreditUnion } from '../creditUnions/CreditUnion'
import { describeCreditUnionStatus } from '../creditUnions/describeCreditUnionStatus'
import { formatDate } from '../creditUnions/formatDate'
import { useCreditUnion } from '../creditUnions/useCreditUnion'
import type { Device } from '../devices/Device'
import { useDevices } from '../devices/useDevices'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import styles from './CreditUnionDetailsPage.module.css'

// Details C ("Facts strip, devices first, More menu"), chosen by Ben on 2026-12-22.
export function CreditUnionDetailsPage() {
  const { creditUnionId = '' } = useParams()
  const { creditUnion, isLoading, loadError, isMissing, replaceCreditUnion, reload } = useCreditUnion(creditUnionId)
  const devicesState = useDevices(creditUnionId)
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const handleStatusChanged = (updated: CreditUnion) => {
    replaceCreditUnion(updated)
    setOpenDialog(null)
    setNotice(updated.status === 'DEACTIVATED' ? `${updated.name} deactivated.` : `${updated.name} activated.`)
  }

  const handleStatusResent = (updated: CreditUnion) => {
    replaceCreditUnion(updated)
    setNotice('Its server got the change.')
  }

  const handleDeviceReleased = (device: Device) => {
    devicesState.replaceDevice(device)
    setNotice(`${device.deviceName} released. Its app shows the setup screen within about 30 minutes, or when it next starts.`)
  }

  if (isLoading) {
    return (
      <p className={styles.message} role="status">
        Loading credit union…
      </p>
    )
  }
  if (loadError !== null) {
    return (
      <div className={styles.message} role="alert">
        <p>{loadError}</p>
        <button type="button" className={controls.secondaryButton} onClick={reload}>
          Try again
        </button>
      </div>
    )
  }
  if (isMissing || creditUnion === null) {
    return (
      <div className={styles.message}>
        <h1 className={styles.missingTitle}>Credit union not found</h1>
        <p>It may have been removed, or the link is wrong.</p>
        <Link to={ROUTE_PATHS.creditUnions} className={controls.secondaryButton}>
          Back to credit unions
        </Link>
      </div>
    )
  }

  const isDeactivated = creditUnion.isProvisioned && creditUnion.status === 'DEACTIVATED'

  return (
    <div className={styles.page}>
      {isDeactivated && <DeactivatedBar creditUnion={creditUnion} onActivate={() => setOpenDialog('activate')} />}
      {creditUnion.isProvisioned && creditUnion.backendStatus === 'OFFLINE' && (
        <MissedChangeStrip creditUnion={creditUnion} onResent={handleStatusResent} />
      )}

      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link to={ROUTE_PATHS.creditUnions}>Credit unions</Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{creditUnion.name}</span>
      </nav>

      <header className={styles.header}>
        <div>
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{creditUnion.name}</h1>
            <StatusBadge badge={describeCreditUnionStatus(creditUnion)} />
          </div>
          <p className={styles.meta}>
            {creditUnion.backendBaseUrl}, registered {formatDate(creditUnion.createdAt)}
          </p>
          <p className={styles.meta}>
            Password reset website: {creditUnion.passwordResetUrl ?? 'not added yet. Add it with Edit.'}
          </p>
        </div>
        <div className={styles.headerActions}>
          {!creditUnion.isProvisioned && (
            <Link to={ROUTE_PATHS.serverSetups} className={controls.primaryButton}>
              Set up server
            </Link>
          )}
          <button type="button" className={controls.secondaryButton} onClick={() => setOpenDialog('edit')}>
            Edit
          </button>
          {creditUnion.isProvisioned && (
            <MoreMenu label={`More actions for ${creditUnion.name}`} items={moreMenuItems(creditUnion, setOpenDialog)} />
          )}
        </div>
      </header>

      <p className={styles.notice} role="status">
        {notice}
      </p>

      <FactsStrip creditUnion={creditUnion} />

      <DevicesSection devicesState={devicesState} isCreditUnionDeactivated={isDeactivated} onReleased={handleDeviceReleased} />

      {openDialog === 'edit' && (
        <EditCreditUnionDialog
          creditUnion={creditUnion}
          onClose={() => setOpenDialog(null)}
          onSaved={(saved) => {
            replaceCreditUnion(saved)
            setOpenDialog(null)
            setNotice('Changes saved.')
          }}
        />
      )}
      {openDialog === 'newCode' && <NewSetupCodeDialog creditUnion={creditUnion} onClose={() => setOpenDialog(null)} />}
      {openDialog === 'deactivate' && (
        <DeactivateCreditUnionDialog
          creditUnion={creditUnion}
          onClose={() => setOpenDialog(null)}
          onDeactivated={handleStatusChanged}
        />
      )}
      {openDialog === 'activate' && (
        <ActivateCreditUnionDialog
          creditUnion={creditUnion}
          onClose={() => setOpenDialog(null)}
          onActivated={handleStatusChanged}
        />
      )}
    </div>
  )
}

// A credit union that isn't set up can't get a new code or change status (the backend answers 409).
function moreMenuItems(creditUnion: CreditUnion, open: (dialog: OpenDialog) => void): MoreMenuItem[] {
  const items: MoreMenuItem[] = [{ label: 'New setup code', onSelect: () => open('newCode') }]
  if (creditUnion.status === 'ACTIVE') {
    items.push({ label: 'Deactivate', onSelect: () => open('deactivate'), isDanger: true })
  }
  return items
}
