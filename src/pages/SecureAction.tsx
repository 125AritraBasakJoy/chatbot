import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { findSecureAction } from '../services/chat/secureLinks'
import { getJourney } from '../services/chat/journeys'
import PageHeader from '../components/ui/PageHeader'
import './SecureAction.scss'

const SecureAction = () => {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()

  const [otp, setOtp] = useState('')
  const [completed, setCompleted] = useState(false)

  const action = id ? findSecureAction(id, searchParams.get('token') ?? '') : undefined
  const journey = action ? getJourney(action.journeyId) : undefined

  if (!action || !journey) {
    return (
      <div className="secure-action">
        <div className="container">
          <div className="secure-action__card">
            <h2>Invalid link</h2>
            <p>
              This secure-action link is not recognised or has expired. Please ask the
              assistant again from your logged-in session to prepare a new one.
            </p>
            <Link to="/" className="button secure-action__back">Back to Home</Link>
          </div>
        </div>
      </div>
    )
  }

  const handleComplete = (e: React.FormEvent) => {
    e.preventDefault()
    setCompleted(true)
  }

  return (
    <div className="secure-action">
      <div className="container">
        <PageHeader
          title={`${isAuthenticated ? 'Prepared request' : 'Authenticated channel'} — ${journey.name.en}`}
          badge="Secure Action"
          subtitle="The assistant prepared this request. Complete it here on the bank's secure authenticated channel — it is never executed inside the chat."
        />

        <div className="secure-action__card">
          <div className="secure-action__grid">
            <div className="secure-action__field">
              <span className="secure-action__label">Reference</span>
              <span className="secure-action__value">{action.id}</span>
            </div>
            <div className="secure-action__field">
              <span className="secure-action__label">Requested for</span>
              <span className="secure-action__value">{action.username}</span>
            </div>
            <div className="secure-action__field">
              <span className="secure-action__label">Status</span>
              <span className="secure-action__value">
                {completed ? 'Completed (demo)' : 'Prepared — awaiting authentication'}
              </span>
            </div>
            <div className="secure-action__field">
              <span className="secure-action__label">Created</span>
              <span className="secure-action__value">
                {new Date(action.createdAt).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="secure-action__notice">
            <i className="pi pi-shield" aria-hidden="true" />
            This is a <strong>mocked</strong> authenticated channel for the demo. In production
            this step runs entirely on the bank's own secure system with real OTP /
            biometric verification — the assistant never executes the action.
          </div>

          {completed ? (
            <div className="secure-action__completed" role="status">
              <i className="pi pi-check-circle" aria-hidden="true" />
              Your {journey.name.en.toLowerCase()} request has been marked as completed in this
              demo. A real request would now be processed by the bank's core system.
            </div>
          ) : (
            <form className="secure-action__form" onSubmit={handleComplete} noValidate>
              <label htmlFor="otp">
                Enter the one-time password sent to your registered mobile
              </label>
              <input
                id="otp"
                type="text"
                inputMode="numeric"
                placeholder="123456"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
              <button type="submit" className="button" disabled={otp.trim().length < 4}>
                Verify & complete (demo)
              </button>
            </form>
          )}

          <Link to="/" className="secure-action__back">Back to Home</Link>
        </div>

        <div className="tbl-compliance-banner">
          <i className="pi pi-shield" aria-hidden="true" />
          Per Bangladesh Bank expectations, sensitive actions are completed only on the bank's
          own authenticated channel — never by the AI directly.
        </div>
      </div>
    </div>
  )
}

export default SecureAction