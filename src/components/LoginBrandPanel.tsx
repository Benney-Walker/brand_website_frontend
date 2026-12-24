import { BrandLogo } from './BrandLogo'
import styles from './LoginBrandPanel.module.css'

export function LoginBrandPanel() {
  return (
    <aside className={styles.panel}>
      <BrandLogo tone="light" />
      <p className={styles.headline}>Every credit union, one console.</p>
      <p className={styles.tagline}>Register credit unions, hand out setup codes and manage their devices.</p>
    </aside>
  )
}
