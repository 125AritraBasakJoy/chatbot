import { Link } from 'react-router-dom'
import './CardOnboardingCTA.scss'

const CardOnboardingCTA = () => {
  return (
    <section className="card-onboarding-cta">
      <div className="container">
        <div className="card-onboarding-cta__inner">
          <div className="card-onboarding-cta__copy">
            <h3 className="card-onboarding-cta__title">
              Apply for a Trust Bank Credit Card
            </h3>
            <p className="card-onboarding-cta__text">
              Check eligibility, get a personalized card recommendation, complete e-KYC and track
              your application — all in one digital journey.
            </p>
          </div>
          <Link to="/onboarding" className="card-onboarding-cta__button">
            Start onboarding
          </Link>
        </div>
      </div>
    </section>
  )
}

export default CardOnboardingCTA