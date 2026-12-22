import { Link } from 'react-router'
import { StatusBadge } from '../components/StatusBadge'
import { formatDateTime } from '../creditUnions/formatDateTime'
import type { ProvisioningJob } from '../provisioning/ProvisioningJob'
import { useProvisioningJobs } from '../provisioning/useProvisioningJobs'
import { useServerSetUp } from '../provisioning/useServerSetUp'
import { creditUnionDetailsPath } from '../routes/creditUnionPaths'
import { ROUTE_PATHS } from '../routes/routePaths'
import controls from '../styles/controls.module.css'
import table from '../styles/dataTable.module.css'
import styles from './ServerSetupsPage.module.css'

const DID_NOT_WORK_BADGE = { label: 'Didn’t work', tone: 'error' } as const

// Setups A ("A Server setups page"), chosen by Ben on 2026-12-22.
export function ServerSetupsPage() {
  const { waitingJobs, isLoading, loadError, reload } = useProvisioningJobs()
  const { setUp, settingUpJobId, failedJobId, errorMessage } = useServerSetUp(reload)
  const failedJob = waitingJobs.find((job) => job.id === failedJobId)

  const renderBody = () => {
    if (isLoading && waitingJobs.length === 0) {
      return (
        <p className={styles.message} role="status">
          Loading server setups…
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
    if (waitingJobs.length === 0) {
      return (
        <div className={styles.message}>
          <p>No credit unions are waiting. Every registered credit union has its server set up.</p>
          <Link to={ROUTE_PATHS.registerCreditUnion} className={controls.secondaryButton}>
            Register credit union
          </Link>
        </div>
      )
    }
    return (
      <div className={`${styles.card} ${table.tableBox}`}>
        <table className={table.table}>
          <thead>
            <tr>
              <th scope="col" style={{ width: '32%' }}>Credit union</th>
              <th scope="col" style={{ width: '20%' }}>Administrator</th>
              <th scope="col" style={{ width: '16%' }}>Registered</th>
              <th scope="col" style={{ width: '20%' }}>Last try</th>
              <th scope="col" style={{ width: '12%' }}>
                <span className={table.visuallyHidden}>Action</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {waitingJobs.map((job) => (
              <tr key={job.id}>
                <th scope="row">
                  <Link to={creditUnionDetailsPath(job.creditUnionId)} className={styles.nameLink}>
                    {job.unionName}
                  </Link>
                </th>
                <td data-label="Administrator">{job.clientName}</td>
                <td data-label="Registered">{formatDateTime(job.createdAt)}</td>
                <td data-label="Last try">{renderLastTry(job)}</td>
                <td className={table.actionCell}>
                  <button
                    type="button"
                    className={job.reason === null ? controls.primaryButton : controls.secondaryButton}
                    onClick={() => setUp(job)}
                    disabled={settingUpJobId !== null}
                    aria-busy={settingUpJobId === job.id}
                    aria-label={`${actionLabel(job, settingUpJobId)}: ${job.unionName}`}
                  >
                    {actionLabel(job, settingUpJobId)}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Server setups</h1>
        <p className={styles.intro}>
          Credit unions that are registered but whose own server isn’t set up yet. Setting one up makes its first
          administrator and gives you its setup code.
        </p>
      </header>
      {settingUpJobId !== null && (
        <p className={styles.progress} role="status">
          Setting up its server. This can take about 30 seconds.
        </p>
      )}
      {errorMessage !== null && (
        <p className={styles.error} role="alert">
          {failedJob === undefined ? errorMessage : `${failedJob.unionName}: ${errorMessage}`}
        </p>
      )}
      {renderBody()}
      {waitingJobs.length > 0 && (
        <p className={styles.footnote}>
          A credit union leaves this list once its server is set up. Until then its card says “Not set up”.
        </p>
      )}
    </div>
  )
}

function renderLastTry(job: ProvisioningJob) {
  if (job.reason === null) {
    return <span className={table.secondary}>Not tried yet</span>
  }
  return (
    <>
      <StatusBadge badge={DID_NOT_WORK_BADGE} />
      <span className={table.secondary}>
        {formatDateTime(job.updatedAt)}. Server said: {job.reason}
      </span>
    </>
  )
}

function actionLabel(job: ProvisioningJob, settingUpJobId: string | null): string {
  if (settingUpJobId === job.id) {
    return 'Setting up…'
  }
  return job.reason === null ? 'Set up server' : 'Try again'
}
