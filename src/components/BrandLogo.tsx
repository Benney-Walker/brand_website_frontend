import logoUrl from '../assets/bynex-logo.png'
import whiteLogoUrl from '../assets/bynex-logo-white.png'
import type { BrandLogoProps } from './BrandLogoProps'
import styles from './BrandLogo.module.css'

export function BrandLogo({ tone = 'dark' }: BrandLogoProps) {
  const isLight = tone === 'light'

  return (
    <div className={styles.lockup}>
      <img src={isLight ? whiteLogoUrl : logoUrl} alt="" className={styles.mark} />
      <span className={isLight ? `${styles.name} ${styles.nameLight}` : styles.name}>Bynex Labs</span>
    </div>
  )
}
