import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { ActivateCreditUnionDialog } from '../components/details/ActivateCreditUnionDialog'
import { CreditUnionTabs } from '../components/details/CreditUnionTabs'
import { DeactivateCreditUnionDialog } from '../components/details/DeactivateCreditUnionDialog'
import { DeactivatedBanner } from '../components/details/DeactivatedBanner'
import type { DetailTabKey } from '../components/details/DetailTabKey'
import { DEFAULT_DETAIL_TAB, panelElementId, parseDetailTab, tabElementId } from '../components/details/detailTabs'
import { DevicesTab } from '../components/details/DevicesTab'
import { EditCreditUnionDialog } from '../components/details/EditCreditUnionDialog'
import type { OpenDialog } from '../components/details/OpenDialog'
import { OverviewTab } from '../components/details/OverviewTab'
import { ReleaseDeviceDialog } from '../components/details/ReleaseDeviceDialog'
import { RotateSetupCodeDialog } from '../components/details/RotateSetupCodeDialog'
import { SetupCodeTab } from '../components/details/SetupCodeTab'
import { StatusSyncWarning } from '../components/details/StatusSyncWarning'
import { StatusBadge } from '../components/StatusBadge'
import { describeCreditUnionStatus } from '../creditUnions/describeCreditUnionStatus'
import { formatDate } from '../creditUnions/formatDate'
import type { CreditUnion } from '../creditUnions/CreditUnion'
import { useCreditUnion } from '../creditUnions/useCreditUnion'
import { useStatusSyncRetry } from '../creditUnions/useStatusSyncRetry'
import type { Device } from '../devices/Device'
import { useDevices } from '../devices/useDevices'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import panels from '../components/details/DetailPanels.module.css'
import styles from './CreditUnionDetailsPage.module.css'

const TAB_QUERY_PARAM = 'tab'

// Details layout B ("Tabs") with action style 1 ("Dialogs"), chosen by Ben on 2026-12-05.
export function CreditUnionDetailsPage() {
  const { creditUnionId = '' } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = parseDetailTab(searchParams.get(TAB_QUERY_PARAM))
  const { creditUnion, isLoading, loadError, isMissing, replaceCreditUnion, reload } = useCreditUnion(creditUnionId)
  const devicesState = useDevices(creditUnionId)
  const [openDialog, setOpenDialog] = useState<OpenDialog>(null)
  const [deviceToRelease, setDeviceToRelease] = useState<Device | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const statusSync = useStatusSyncRetry(creditUnion, replaceCreditUnion)

  const selectTab = (tab: DetailTabKey) => {
    const nextParams = new URLSearchParams(searchParams)
    if (tab === DEFAULT_DETAIL_TAB) {
      nextParams.delete(TAB_QUERY_PARAM)
    } else {
      nextParams.set(TAB_QUERY_PARAM, tab)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const handleDeviceReleased = (device: Device) => {
    devicesState.replaceDevice(device)
    setDeviceToRelease(null)
    setNotice('Device released. Its app shows the setup screen within about 30 minutes, or when it next starts.')
  }

  const handleStatusChanged = (updated: CreditUnion) => {
    replaceCreditUnion(updated)
    setOpenDialog(null)
    setNotice(updated.status === 'INACTIVE' ? `${updated.name} deactivated.` : `${updated.name} activated.`)
  }

  if (isLoading) {
    return <p className={styles.message} role="status">Loading credit union…</p>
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

  return (
    <div className={styles.page}>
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
            {creditUnion.backendBaseUrl} · Registered {formatDate(creditUnion.createdAt)}
          </p>
        </div>
        <div className={styles.headerActions}>
          <button type="button" className={controls.secondaryButton} onClick={() => setOpenDialog('edit')}>
            Edit
          </button>
          {creditUnion.status === 'ACTIVE' && (
            <button type="button" className={controls.dangerOutlineButton} onClick={() => setOpenDialog('deactivate')}>
              Deactivate
            </button>
          )}
        </div>
      </header>

      {creditUnion.status === 'INACTIVE' && (
        <DeactivatedBanner creditUnion={creditUnion} onActivate={() => setOpenDialog('activate')} />
      )}
      {!creditUnion.backendStatusSynced && (
        <StatusSyncWarning
          creditUnion={creditUnion}
          isRetrying={statusSync.isRetrying}
          retryError={statusSync.retryError}
          onRetry={statusSync.retry}
        />
      )}

      <p className={styles.notice} role="status">
        {notice}
      </p>

      <CreditUnionTabs
        activeTab={activeTab}
        deviceCount={devicesState.isLoading || devicesState.loadError !== null ? null : devicesState.devices.length}
        onSelect={selectTab}
      />
      <div
        id={panelElementId(activeTab)}
        role="tabpanel"
        aria-labelledby={tabElementId(activeTab)}
        tabIndex={0}
        className={panels.panel}
      >
        {activeTab === 'overview' && <OverviewTab creditUnion={creditUnion} />}
        {activeTab === 'devices' && <DevicesTab devicesState={devicesState} onRelease={setDeviceToRelease} />}
        {activeTab === 'setup-code' && <SetupCodeTab onRotate={() => setOpenDialog('rotate')} />}
      </div>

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
      {openDialog === 'rotate' && (
        <RotateSetupCodeDialog
          creditUnion={creditUnion}
          onClose={() => setOpenDialog(null)}
          onRotated={(rotated) => {
            replaceCreditUnion(rotated)
            setNotice('New setup code issued. The old code no longer works for new setups.')
          }}
        />
      )}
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
      {deviceToRelease !== null && (
        <ReleaseDeviceDialog
          device={deviceToRelease}
          creditUnionName={creditUnion.name}
          onClose={() => setDeviceToRelease(null)}
          onReleased={handleDeviceReleased}
        />
      )}
    </div>
  )
}
