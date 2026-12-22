import { useId, useState } from 'react'
import type { Device } from '../../devices/Device'
import { matchesDeviceSearch } from '../../devices/matchesDeviceSearch'
import controls from '../../styles/controls.module.css'
import table from '../../styles/dataTable.module.css'
import type { DevicesSectionProps } from './DevicesSectionProps'
import { DevicesTable } from './DevicesTable'
import styles from './DevicesSection.module.css'

export function DevicesSection({ devicesState, isCreditUnionDeactivated, onReleased }: DevicesSectionProps) {
  const { devices, isLoading, loadError, reload } = devicesState
  const searchId = useId()
  const [query, setQuery] = useState('')
  const matching = devices.filter((device) => matchesDeviceSearch(device, query))

  const renderBody = () => {
    if (isLoading) {
      return (
        <p className={styles.message} role="status">
          Loading devices…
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
    if (devices.length === 0) {
      return (
        <p className={styles.message}>
          No phones or computers are set up yet. Staff set one up by entering the setup code in Cash Client.
        </p>
      )
    }
    if (matching.length === 0) {
      return (
        <p className={styles.message} role="status">
          No devices match "{query.trim()}".
        </p>
      )
    }
    return <DevicesTable devices={matching} isCreditUnionDeactivated={isCreditUnionDeactivated} onReleased={onReleased} />
  }

  return (
    <section className={styles.section} aria-labelledby={`${searchId}-title`}>
      <div className={styles.header}>
        <div>
          <h2 id={`${searchId}-title`} className={styles.title}>
            Devices
          </h2>
          {!isLoading && loadError === null && <p className={styles.count}>{countLabel(devices, isCreditUnionDeactivated)}</p>}
        </div>
        {devices.length > 0 && (
          <>
            <label htmlFor={searchId} className={table.visuallyHidden}>
              Search devices
            </label>
            <input
              id={searchId}
              type="search"
              className={styles.search}
              placeholder="Search devices"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </>
        )}
      </div>
      {renderBody()}
    </section>
  )
}

function countLabel(devices: readonly Device[], isCreditUnionDeactivated: boolean): string {
  const active = devices.filter((device) => device.status === 'ACTIVE').length
  const released = devices.length - active
  const activeLabel = isCreditUnionDeactivated ? `${active} suspended while deactivated` : `${active} active`
  return `${activeLabel}, ${released} released`
}
