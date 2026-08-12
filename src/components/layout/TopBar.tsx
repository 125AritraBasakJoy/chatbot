import { Link } from 'react-router-dom'
import { topBarRightLinks } from '../../data/trustBankData'
import { useAuth } from '../../hooks/useAuth'
import './TopBar.scss'

const TopBar = () => {
  const { user, isAuthenticated, logout } = useAuth()

  return (
    <div className="topbar">
      <div className="container-fluid topbar__container">
        <div className="topbar__left">
          <span className="topbar__tagline">Trust Bank PLC — A Bank for Financial Inclusion</span>
        </div>
        <div className="topbar__right">
          {isAuthenticated && user ? (
            <div className="topbar__session">
              <span className="topbar__welcome">Welcome, {user.displayName}</span>
              <button type="button" className="topbar__logout" onClick={logout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="topbar__login">
              {topBarRightLinks.map((link, i) => (
                <span key={i} className="topbar__login-item">
                  <img src={link.icon} alt="" />
                  <a href={link.url} target="_blank" rel="noreferrer">
                    {link.label}
                  </a>
                </span>
              ))}
              <Link to="/login" className="topbar__logout">
                Sign in
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TopBar