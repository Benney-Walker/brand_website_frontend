import { useCallback, useState } from 'react'
import { formatDate } from '../../creditUnions/formatDate'
import { formatDateTime } from '../../creditUnions/formatDateTime'
import type { Device } from '../../devices/Device'
import { describeDeviceStatus } from '../../devices/describeDeviceStatus'
import { platformLabel } from '../../devices/platformLabel'
import { shortenDeviceId } from '../../devices/shortenDeviceId'
import table from '../../styles/dataTable.module.css'
import { StatusBadge } from '../StatusBadge'
import type { DevicesTableProps } from './DevicesTableProps'
import { ReleaseDevicePopover } from './ReleaseDevicePopover'
import styles from './DevicesTable.module.css'

export function DevicesTable({ devices, isCreditUnionDeactivated, onReleased }: DevicesTableProps) {
  const [releasingDeviceId, setReleasingDeviceId] = useState<string | null>(null)
  const closePopover = useCallback(() => setReleasingDeviceId(null), [])

  const handleReleased = (device: Device) => {
    setReleasingDeviceId(null)
    onReleased(device)
  }

  return (
    // No scrolling box here: it would clip the release pop-up. Under 720px the rows stack instead.
    <div>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col" style={{ width: '28%' }}>Device</th>
            <th scope="col" style={{ width: '12%' }}>Platform</th>
            <th scope="col" style={{ width: '20%' }}>Status</th>
            <th scope="col" style={{ width: '14%' }}>Set up</th>
            <th scope="col" style={{ width: '16%' }}>Last seen</th>
            <th scope="col" style={{ width: '10%' }}>
              <span className={table.visuallyHidden}>Action</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {devices.map((device) => (
            <tr key={device.id}>
              <th scope="row">
                {device.deviceName}
                <span className={table.secondary} title={device.deviceId}>
                  {shortenDeviceId(device.deviceId)}
                </span>
              </th>
              <td data-label="Platform">{platformLabel(device.platform)}</td>
              <td data-label="Status">
                <StatusBadge badge={describeDeviceStatus(device, isCreditUnionDeactivated)} />
                {device.releasedAt !== null && <span className={table.secondary}>{formatDate(device.releasedAt)}</span>}
              </td>
              <td data-label="Set up">{device.activatedAt === null ? 'Not yet' : formatDate(device.activatedAt)}</td>
              <td data-label="Last seen">{device.lastSeenAt === null ? 'Never' : formatDateTime(device.lastSeenAt)}</td>
              <td className={`${table.actionCell} ${styles.actionCell}`}>
                {device.status === 'ACTIVE' && (
                  <>
                    <button
                      type="button"
                      className={styles.releaseButton}
                      aria-expanded={releasingDeviceId === device.id}
                      aria-label={`Release ${device.deviceName}`}
                      onClick={() => setReleasingDeviceId(releasingDeviceId === device.id ? null : device.id)}
                    >
                      Release
                    </button>
                    {releasingDeviceId === device.id && (
                      <ReleaseDevicePopover device={device} onClose={closePopover} onReleased={handleReleased} />
                    )}
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
