import HeroSlider from '../components/home/HeroSlider'
import QuickFeatures from '../components/home/QuickFeatures'
import ProductsCarousel from '../components/home/ProductsCarousel'
import TrustedPartners from '../components/home/TrustedPartners'
import TrustMoneyApp from '../components/home/TrustMoneyApp'
import CardOnboardingCTA from '../components/home/CardOnboardingCTA'
import BankGlanceCounters from '../components/home/BankGlanceCounters'

const Home = () => {
  return (
    <>
      <HeroSlider />
      <QuickFeatures />
      <ProductsCarousel />
      <TrustedPartners />
      <TrustMoneyApp />
      <CardOnboardingCTA />
      <BankGlanceCounters />
    </>
  )
}

export default Home