import type { StatusBadgeProps } from './StatusBadgeProps'
import styles from './StatusBadge.module.css'

export function StatusBadge({ badge }: StatusBadgeProps) {
  return <span className={`${styles.badge} ${styles[badge.tone]}`}>{badge.label}</span>
}
