import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks/useAuth'
import { logoUrl } from '../../data/trustBankData'
import './SessionBar.scss'

const SessionBar = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const contextLabel = user?.role === 'admin' ? 'Admin Console' : 'Customer Portal'
  const isAdmin = user?.role === 'admin'

  const navItems = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard', icon: 'pi-th-large' },
      ]
    : [
        { to: '/user', label: 'Dashboard', icon: 'pi-th-large' },
        { to: '/onboarding', label: 'Card Onboarding', icon: 'pi-credit-card' },
        { to: '/onboarding/track', label: 'Track Application', icon: 'pi-search' },
      ]

  const isActive = (to: string) => {
    if (to === '/admin') return location.pathname === '/admin'
    if (to === '/user') return location.pathname === '/user'
    return location.pathname.startsWith(to)
  }

  return (
    <div className="sessionbar">
      <div className="sessionbar__top-line" />
      <div className="container-fluid sessionbar__container">
        <div className="sessionbar__brand">
          <img src={logoUrl} alt="Trust Bank PLC" />
          <span className="sessionbar__context">{contextLabel}</span>
        </div>

        <div className="sessionbar__actions">
          {user && (
            <>
              <span className="sessionbar__welcome">Welcome, {user.displayName}</span>
              <span className={`sessionbar__role sessionbar__role--${user.role}`}>
                <i className="pi pi-user" aria-hidden="true" />
                {user.role}
              </span>
            </>
          )}
          <button type="button" className="sessionbar__logout" onClick={handleLogout}>
            <i className="pi pi-sign-out" aria-hidden="true" />
            Log out
          </button>
        </div>
      </div>

      <nav className="sessionbar__nav">
        <div className="container-fluid sessionbar__nav-inner">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`sessionbar__nav-link ${isActive(item.to) ? 'is-active' : ''}`}
            >
              <i className={`pi ${item.icon}`} aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  )
}

export default SessionBar