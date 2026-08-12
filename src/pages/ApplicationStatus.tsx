import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ApplicationStatusCard from '../components/onboarding/ApplicationStatusCard'
import PageHeader from '../components/ui/PageHeader'
import { OnboardingService } from '../services/onboarding/OnboardingService'
import { CardApplication } from '../services/onboarding/types'

const ApplicationStatus = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const ref = searchParams.get('ref') ?? ''

  const [app, setApp] = useState<CardApplication | null>(() =>
    ref ? OnboardingService.get(ref) ?? null : OnboardingService.latest() ?? null,
  )
  const [advancing, setAdvancing] = useState(false)
  const [worked, setWorked] = useState<CardApplication | null>(null)

  const refreshFromRef = (nextRef: string) => {
    const next = OnboardingService.get(nextRef) ?? null
    setApp(next)
    setWorked(null)
  }

  const handleAdvance = () => {
    if (!app) return
    setAdvancing(true)
    setTimeout(() => {
      const next = OnboardingService.advanceOnce(app.refId)
      setApp(next)
      setWorked(next)
      setAdvancing(false)
    }, 400)
  }

  return (
    <div className="onboarding">
      <div className="container">
        <PageHeader
          title="Track your card application"
          badge="Application Status"
          subtitle="Enter your application reference to see the current status of your digital credit-card application."
        />

        <form
          className="application-track__search"
          onSubmit={(e) => {
            e.preventDefault()
            refreshFromRef(ref)
          }}
        >
          <input
            value={ref}
            onChange={(e) => setSearchParams(e.target.value ? { ref: e.target.value } : {}, { replace: true })}
            placeholder="Enter application reference, e.g. TBL…"
          />
          <button type="submit" className="button">Track</button>
        </form>

        {app ? (
          <ApplicationStatusCard app={app} onAdvance={handleAdvance} advancing={advancing} />
        ) : (
          <p className="application-track__empty">
            No application found for that reference. Start a new application at{' '}
            <Link to="/onboarding">/onboarding</Link>.
          </p>
        )}

        {worked && (
          <p className="application-status__hint">
            (Simulated: status updated to <strong>{worked.status}</strong>)
          </p>
        )}

        <div className="tbl-compliance-banner">
          <i className="pi pi-shield" aria-hidden="true" />
          Application data stays in-country per Bangladesh Bank Cloud Computing Guidelines.
        </div>
      </div>
    </div>
  )
}

export default ApplicationStatus