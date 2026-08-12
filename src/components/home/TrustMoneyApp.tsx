import './TrustMoneyApp.scss'

const TrustMoneyApp = () => {
  return (
    <div className="trust-money-app">
      <div className="container-fluid">
        <div className="trust-money-app__row">
          <div className="trust-money-app__image">
            <img src="https://www.tblbd.com/sites/default/files/tmhome.jpeg" alt="Trust Money app" />
          </div>
          <div className="trust-money-app__content">
            <h3 className="trust-money-app__title">TRUST MONEY APP</h3>
            <p className="trust-money-app__text">
              Trust Money is a safe and secure App from Trust Bank PLC, with 50+ features and
              services satisfying more than just banking needs.
            </p>
            <a href="/trust-money-apps" className="button trust-money-app__button">
              Explore More
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrustMoneyApp