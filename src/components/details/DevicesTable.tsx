import { formatDate } from '../../creditUnions/formatDate'
import { formatDateTime } from '../../creditUnions/formatDateTime'
import { describeDeviceStatus } from '../../devices/describeDeviceStatus'
import { platformLabel } from '../../devices/platformLabel'
import { shortenDeviceId } from '../../devices/shortenDeviceId'
import { StatusBadge } from '../StatusBadge'
import type { DevicesTableProps } from './DevicesTableProps'
import styles from './DevicesTable.module.css'

export function DevicesTable({ devices, onRelease }: DevicesTableProps) {
  return (
    <table className={styles.table}>
      <thead>
        <tr>
          <th scope="col">Device</th>
          <th scope="col">Platform</th>
          <th scope="col">Status</th>
          <th scope="col">Last seen</th>
          <th scope="col">
            <span className={styles.visuallyHidden}>Actions</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {devices.map((device) => (
          <tr key={device.id}>
            <td>
              <span className={styles.deviceId} title={device.deviceId}>
                {shortenDeviceId(device.deviceId)}
              </span>
              <span className={styles.secondary}>Set up {formatDate(device.activatedAt)}</span>
            </td>
            <td data-label="Platform">{platformLabel(device.platform)}</td>
            <td data-label="Status">
              <StatusBadge badge={describeDeviceStatus(device)} />
              {device.releasedAt !== null && (
                <span className={styles.secondary}>
                  {formatDate(device.releasedAt)}
                  {device.releasedBy !== null && ` by ${device.releasedBy}`}
                </span>
              )}
            </td>
            <td className={styles.lastSeen} data-label="Last seen">{device.lastSeenAt === null ? 'Never' : formatDateTime(device.lastSeenAt)}</td>
            <td className={styles.actionCell}>
              {device.status === 'ACTIVE' && (
                <button
                  type="button"
                  className={styles.releaseButton}
                  onClick={() => onRelease(device)}
                  aria-label={`Release ${platformLabel(device.platform)} device ${shortenDeviceId(device.deviceId)}`}
                >
                  Release
                </button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
