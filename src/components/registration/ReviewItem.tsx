import type { ReviewItemProps } from './ReviewItemProps'
import styles from './ReviewStep.module.css'

export function ReviewItem({ label, value }: ReviewItemProps) {
  return (
    <div className={styles.item}>
      <dt className={styles.term}>{label}</dt>
      <dd className={styles.value}>{value}</dd>
    </div>
  )
}
