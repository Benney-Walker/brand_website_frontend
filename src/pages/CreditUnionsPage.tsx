import { useState } from 'react'
import { Link } from 'react-router'
import { CreditUnionsTable } from '../components/CreditUnionsTable'
import { matchesCreditUnionSearch } from '../creditUnions/matchesCreditUnionSearch'
import { useCreditUnions } from '../creditUnions/useCreditUnions'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import styles from './CreditUnionsPage.module.css'

const SEARCH_INPUT_ID = 'credit-union-search'

export function CreditUnionsPage() {
  const { creditUnions, isLoading, loadError, reload } = useCreditUnions()
  const [searchQuery, setSearchQuery] = useState('')
  const matchingCreditUnions = creditUnions.filter((creditUnion) => matchesCreditUnionSearch(creditUnion, searchQuery))

  const renderBody = () => {
    if (isLoading) {
      return <p className={styles.message} role="status">Loading credit unions…</p>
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
            Registering creates the credit union, sets up its first administrator and gives you the setup code its staff
            enter in the Cash Client apps.
          </p>
          <Link to={ROUTE_PATHS.registerCreditUnion} className={controls.primaryButton}>
            Register credit union
          </Link>
        </div>
      )
    }
    if (matchingCreditUnions.length === 0) {
      return <p className={styles.message}>No credit unions match "{searchQuery.trim()}".</p>
    }
    return <CreditUnionsTable creditUnions={matchingCreditUnions} />
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Credit unions</h1>
          {!isLoading && loadError === null && (
            <p className={styles.count}>{registeredCountLabel(creditUnions.length)}</p>
          )}
        </div>
        <Link to={ROUTE_PATHS.registerCreditUnion} className={controls.primaryButton}>
          Register credit union
        </Link>
      </header>

      <section className={styles.card} aria-label="Registered credit unions">
        <div className={styles.toolbar}>
          <label htmlFor={SEARCH_INPUT_ID} className={styles.visuallyHidden}>
            Search credit unions
          </label>
          <input
            id={SEARCH_INPUT_ID}
            type="search"
            className={styles.search}
            placeholder="Search by name, contact or phone"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
        </div>
        {renderBody()}
      </section>
    </div>
  )
}

function registeredCountLabel(count: number): string {
  return count === 1 ? '1 registered' : `${count} registered`
}
