import { useState } from 'react'
import { Link } from 'react-router'
import { CreditUnionCard } from '../components/CreditUnionCard'
import { matchesCreditUnionSearch } from '../creditUnions/matchesCreditUnionSearch'
import { summarizeCreditUnions } from '../creditUnions/summarizeCreditUnions'
import { useCreditUnions } from '../creditUnions/useCreditUnions'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import styles from './CreditUnionsPage.module.css'

const SEARCH_INPUT_ID = 'credit-union-search'

// Credit unions C ("Top bar and cards"), chosen by Ben on 2026-12-22.
export function CreditUnionsPage() {
  const { creditUnions, isLoading, loadError, reload } = useCreditUnions()
  const [searchQuery, setSearchQuery] = useState('')
  const matchingCreditUnions = creditUnions.filter((creditUnion) => matchesCreditUnionSearch(creditUnion, searchQuery))

  const renderBody = () => {
    if (isLoading) {
      return (
        <p className={styles.message} role="status">
          Loading credit unions…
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
    if (creditUnions.length === 0) {
      return (
        <div className={styles.emptyState}>
          <h2 className={styles.emptyTitle}>Register your first credit union</h2>
          <p className={styles.emptyText}>
            Registering saves the credit union and its first administrator. Then you set up its server and get the setup
            code its staff enter in the Cash Client apps.
          </p>
          <Link to={ROUTE_PATHS.registerCreditUnion} className={controls.primaryButton}>
            Register credit union
          </Link>
        </div>
      )
    }
    if (matchingCreditUnions.length === 0) {
      return (
        <p className={styles.message} role="status">
          No credit unions match "{searchQuery.trim()}".
        </p>
      )
    }
    return (
      <ul className={styles.grid} aria-label="Credit unions">
        {matchingCreditUnions.map((creditUnion) => (
          <CreditUnionCard key={creditUnion.id} creditUnion={creditUnion} />
        ))}
      </ul>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleBlock}>
          <h1 className={styles.title}>Credit unions</h1>
          {!isLoading && loadError === null && <p className={styles.count}>{summarizeCreditUnions(creditUnions)}</p>}
        </div>
        <div className={styles.tools}>
          <label htmlFor={SEARCH_INPUT_ID} className={styles.visuallyHidden}>
            Search credit unions
          </label>
          <input
            id={SEARCH_INPUT_ID}
            type="search"
            className={styles.search}
            placeholder="Search credit unions"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          <Link to={ROUTE_PATHS.registerCreditUnion} className={controls.primaryButton}>
            Register credit union
          </Link>
        </div>
      </header>
      {renderBody()}
    </div>
  )
}
