import { Link } from 'react-router-dom'
import { CardApplication, OnboardingStatus } from '../../services/onboarding/types'
import { ONBOARDING_STATUS_STEPS } from '../../services/onboarding/OnboardingService'

const STATUS_INDEX: Record<OnboardingStatus, number> = {
  draft: -1,
  submitted: 0,
  underReview: 1,
  approved: 2,
  cardIssued: 3,
}

export interface ApplicationStatusCardProps {
  app: CardApplication
  onAdvance?: () => void
  advancing?: boolean
}

const ApplicationStatusCard = ({
  app,
  onAdvance,
  advancing,
}: ApplicationStatusCardProps) => {
  const doneUpTo = STATUS_INDEX[app.status]

  return (
    <div className="application-status">
      <h3 className="application-status__title">
        Application {app.refId}
      </h3>

      <ul className="application-status__timeline">
        {ONBOARDING_STATUS_STEPS.map((step, i) => {
          const isDone = doneUpTo >= i
          const isCurrent = doneUpTo === i && app.status !== 'cardIssued'
          return (
            <li key={step.done} className={`application-status__item ${isDone ? 'is-done' : ''} ${isCurrent ? 'is-current' : ''}`}>
              <span className="application-status__dot" />
              <span className="application-status__label">
                {step.done} {isCurrent && '· in progress'}
              </span>
            </li>
          )
        })}
      </ul>

      {app.recommendation && (
        <p className="application-status__recommendation">
          Requested card: <strong>{app.recommendation.cardName}</strong>
        </p>
      )}

      {onAdvance && (
        <button type="button" className="button" onClick={onAdvance} disabled={advancing}>
          {advancing ? 'Advancing…' : 'Simulate next status (demo)'}
        </button>
      )}

      <p className="application-status__hint">
        In production, tracking is powered by the bank&apos;s core backend; the status buttons
        above only simulate the lifecycle for this demo.
      </p>

      <Link to="/" className="dashboard__home-link">Back to Home</Link>
    </div>
  )
}

export default ApplicationStatusCard