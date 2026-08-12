import './TrustedPartners.scss'

const TrustedPartners = () => {
  return (
    <div className="trusted-partners">
      <div className="container">
        <div className="trusted-partners__row">
          <div className="trusted-partners__image">
            <img
              src="https://www.tblbd.com/sites/default/files/Universe-cards-2.png"
              alt="Trust Universe"
              className="trusted-partners__img"
            />
          </div>
          <div className="trusted-partners__content">
            <h2 className="trusted-partners__title">
              Explore the world of Trusted Partners with Trust Bank Cards!
            </h2>
            <p className="trusted-partners__text">
              The Trusted Partner program is an exciting opportunity for our Debit and Credit
              cardholders. With access to exclusive benefits, including instant discounts and special
              offers from our Bogo, EMI, and Discount partners, this program delivers exceptional
              value at every turn. Designed to elevate the customer experience, the Trusted Partner
              program brings you closer to incredible rewards and seamless banking solutions. We are
              committed to continuously expanding these partnerships, ensuring even more thrilling
              opportunities which are always just a swipe away for our valued cardholders.
            </p>
            <a href="/trusted-partners" className="button trusted-partners__button">
              Explore Trusted Partners
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TrustedPartners