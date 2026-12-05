import type { DetailItemProps } from './DetailItemProps'
import styles from './DetailPanels.module.css'

export function DetailItem({ label, children }: DetailItemProps) {
  return (
    <div className={styles.item}>
      <dt className={styles.term}>{label}</dt>
      <dd className={styles.value}>{children}</dd>
    </div>
  )
}
