import logoUrl from '../assets/bynex-logo.png'
import styles from './BrandLogo.module.css'

export function BrandLogo() {
  return (
    <div className={styles.lockup}>
      <img src={logoUrl} alt="" className={styles.mark} />
      <span className={styles.name}>Bynex Labs</span>
    </div>
  )
}
