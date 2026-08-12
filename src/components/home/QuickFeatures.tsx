import { quickFeatures } from '../../data/trustBankData'
import './QuickFeatures.scss'

const QuickFeatures = () => {
  return (
    <div className="quick-features">
      <div className="container-fluid">
        <div className="quick-features__grid">
          {quickFeatures.map((feature, i) => (
            <div key={i} className="quick-features__item">
              <a href={feature.url} className="quick-features__link">
                <div className="quick-features__icon">
                  <img src={feature.icon} alt={feature.title} width="90" height="90" />
                </div>
                <h5 className="quick-features__title">{feature.title}</h5>
                <p className="quick-features__subtitle">{feature.subtitle}</p>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default QuickFeatures