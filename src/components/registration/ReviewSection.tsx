import type { ReviewSectionProps } from './ReviewSectionProps'
import styles from './ReviewStep.module.css'

export function ReviewSection({ title, onEdit, children }: ReviewSectionProps) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        <button type="button" className={styles.editButton} onClick={onEdit} aria-label={`Edit ${title.toLowerCase()}`}>
          Edit
        </button>
      </div>
      <dl className={styles.list}>{children}</dl>
    </section>
  )
}
