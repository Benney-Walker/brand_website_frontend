import { useState } from 'react'
import { matchesDeviceSearch } from '../../devices/matchesDeviceSearch'
import controls from '../../styles/controls.module.css'
import { StatusBadge } from '../StatusBadge'
import type { DevicesTabProps } from './DevicesTabProps'
import { DevicesTable } from './DevicesTable'
import styles from './DevicesTab.module.css'

const SEARCH_INPUT_ID = 'device-search'

export function DevicesTab({ devicesState, onRelease }: DevicesTabProps) {
  const { devices, isLoading, loadError, reload } = devicesState
  const [searchQuery, setSearchQuery] = useState('')
  const matchingDevices = devices.filter((device) => matchesDeviceSearch(device, searchQuery))
  const activeCount = devices.filter((device) => device.status === 'ACTIVE').length
  const releasedCount = devices.length - activeCount

  const renderBody = () => {
    if (isLoading) {
      return <p className={styles.message} role="status">Loading devices…</p>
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
    if (devices.length === 0) {
      return (
        <p className={styles.message}>
          No devices yet. A device appears here once credit union staff enter the setup code in the Cash Client app.
        </p>
      )
    }
    if (matchingDevices.length === 0) {
      return <p className={styles.message}>No devices match "{searchQuery.trim()}".</p>
    }
    return <DevicesTable devices={matchingDevices} onRelease={onRelease} />
  }

  return (
    <section className={styles.card} aria-label="Devices">
      <div className={styles.toolbar}>
        <label htmlFor={SEARCH_INPUT_ID} className={styles.visuallyHidden}>
          Search devices
        </label>
        <input
          id={SEARCH_INPUT_ID}
          type="search"
          className={styles.search}
          placeholder="Search by device ID or platform"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
        />
        {!isLoading && loadError === null && devices.length > 0 && (
          <div className={styles.counts}>
            <StatusBadge badge={{ label: `Active ${activeCount}`, tone: 'success' }} />
            <StatusBadge badge={{ label: `Released ${releasedCount}`, tone: 'neutral' }} />
          </div>
        )}
      </div>
      {renderBody()}
    </section>
  )
}
