import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { storageGet } from '../services/lib/persistence'
import { SecureAction } from '../services/chat/secureLinks'
import { getJourney } from '../services/chat/journeys'
import { OnboardingService } from '../services/onboarding/OnboardingService'
import PageHeader from '../components/ui/PageHeader'
import SectionCard from '../components/ui/SectionCard'
import StatusPill from '../components/ui/StatusPill'
import EmptyState from '../components/ui/EmptyState'
import '../styles/session.scss'
import './UserDashboard.scss'

const UserDashboard = () => {
  const { user } = useAuth()

  const secureActions = user
    ? Object.values(storageGet<Record<string, SecureAction>>('secure-actions') ?? {})
        .filter((action) => action.username === user.username)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, 5)
    : []

  const latestApp = OnboardingService.latest()

  return (
    <div className="tbl-session">
      <div className="container-fluid">
        <PageHeader
          title={`Welcome, ${user?.displayName}`}
          badge="Customer Portal"
          subtitle="Your personalized banking assistant — manage cards securely, start applications, and track progress."
        />

        <div className="tbl-session__layout">
          <aside className="tbl-session__sidebar">
            <ul className="tbl-session__nav">
              <li className="tbl-session__nav-item">
                <Link to="/user" className="is-active">
                  <i className="pi pi-th-large" aria-hidden="true" /> Dashboard
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/onboarding">
                  <i className="pi pi-credit-card" aria-hidden="true" /> Card Onboarding
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/onboarding/track">
                  <i className="pi pi-search" aria-hidden="true" /> Track Application
                </Link>
              </li>
            </ul>
          </aside>

          <div className="tbl-session__content">
            <div className="tbl-session__quick-grid">
              <Link to="/onboarding" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-credit-card" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Start Card Application</span>
                <span className="tbl-quick-action__desc">Eligibility → e-KYC → submit</span>
              </Link>
              <Link to="/onboarding/track" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-search" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Track Application</span>
                <span className="tbl-quick-action__desc">Check your application status</span>
              </Link>
              <Link to="/user" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-lock" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Secure Actions</span>
                <span className="tbl-quick-action__desc">PIN change, block, replace, limits</span>
              </Link>
              <Link to="/user" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-comments" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Ask the Assistant</span>
                <span className="tbl-quick-action__desc">Open chat (bottom-right) for help</span>
              </Link>
            </div>

            <div className="tbl-session__two-col">
              <SectionCard title="Your Profile">
                <div className="user-profile">
                  <div className="user-profile__avatar">
                    {user?.displayName?.charAt(0) ?? 'U'}
                  </div>
                  <div className="user-profile__details">
                    <span className="user-profile__name">{user?.displayName}</span>
                    <span className="user-profile__username">@{user?.username}</span>
                    <span className="user-profile__role">
                      <i className="pi pi-user" aria-hidden="true" /> {user?.role}
                    </span>
                  </div>
                </div>
                <div className="user-profile__meta">
                  <div>
                    <span>Session</span>
                    <strong>Active</strong>
                  </div>
                  <div>
                    <span>Language</span>
                    <strong>EN / BN</strong>
                  </div>
                  <div>
                    <span>Channel</span>
                    <strong>Secure</strong>
                  </div>
                </div>
              </SectionCard>

              <SectionCard title="Latest Application">
                {latestApp ? (
                  <div className="user-app">
                    <div className="user-app__ref">
                      <span>Reference</span>
                      <strong>{latestApp.refId}</strong>
                    </div>
                    <div className="user-app__status">
                      <span>Status</span>
                      <StatusPill status={latestApp.status === 'draft' ? 'draft' : latestApp.status === 'submitted' ? 'prepared' : 'active'} label={latestApp.status} />
                    </div>
                    <div className="user-app__date">
                      <span>Created</span>
                      <strong>{new Date(latestApp.createdAt).toLocaleDateString()}</strong>
                    </div>
                    <Link to="/onboarding/track" className="button user-app__cta">
                      Track application
                    </Link>
                  </div>
                ) : (
                  <EmptyState
                    icon={<i className="pi pi-credit-card" aria-hidden="true" />}
                    title="No application yet"
                    description="Start your digital credit-card onboarding journey — eligibility, recommendation, e-KYC and tracking."
                    action={
                      <Link to="/onboarding" className="button">
                        Start onboarding
                      </Link>
                    }
                  />
                )}
              </SectionCard>
            </div>

            <SectionCard
              title="Recent Secure Actions"
              actions={
                <span className="user-secure__hint">
                  Prepared by the assistant — never executed in chat
                </span>
              }
            >
              {secureActions.length > 0 ? (
                <ul className="tbl-activity-list">
                  {secureActions.map((action) => {
                    const journey = getJourney(action.journeyId)
                    return (
                      <li key={action.id} className="tbl-activity-list__item">
                        <div className="tbl-activity-list__icon">
                          <i className="pi pi-lock" aria-hidden="true" />
                        </div>
                        <div className="tbl-activity-list__text">
                          <strong>{journey?.name.en ?? action.journeyId}</strong> — {action.id}
                        </div>
                        <StatusPill status="prepared" label="Prepared" />
                        <Link
                          to={`/secure/action/${action.id}?token=${action.token}`}
                          className="user-secure__link"
                        >
                          Complete securely
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <EmptyState
                  icon={<i className="pi pi-lock" aria-hidden="true" />}
                  title="No secure actions yet"
                  description="Ask the assistant (bottom-right) to prepare a PIN change, card block, replacement, or limit change."
                />
              )}
            </SectionCard>

            <div className="tbl-compliance-banner tbl-session__compliance">
              <i className="pi pi-shield" aria-hidden="true" />
              Sensitive actions are prepared by the AI but completed only on the bank's secure
              authenticated channel — never inside the chat.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default UserDashboard