import { logoUrl } from '../../data/trustBankData'
import './AuthBar.scss'

const AuthBar = () => {
  return (
    <div className="authbar">
      <div className="container-fluid authbar__container">
        <a href="/" className="authbar__brand" title="Home">
          <img src={logoUrl} alt="Trust Bank PLC" />
        </a>
        <span className="authbar__label">Log in</span>
      </div>
    </div>
  )
}

export default AuthBar