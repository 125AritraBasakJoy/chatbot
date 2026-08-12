import { footerLogoUrl, socialLinks, externalLinks } from '../../data/trustBankData'
import './Footer.scss'

const Footer = () => {
  return (
    <footer className="footer">
      {/* Footer Top - Logo */}
      <div className="footer__top">
        <div className="container">
          <div className="footer__logo">
            <a href="/" title="Home" rel="home">
              <img src={footerLogoUrl} alt="Trust Bank PLC" />
            </a>
          </div>
        </div>
      </div>

      {/* Footer Bottom - Background image section */}
      <div className="footer__bottom">
        <div className="container-fluid">
          <div className="footer__spacer">&nbsp;</div>
        </div>
      </div>

      {/* Sub Footer */}
      <div className="subfooter">
        <div className="container-fluid">
          <div className="subfooter__container">
            <div className="subfooter__left">
              <div className="subfooter__copyright">
                Copyright © 2025 Trust Bank PLC. All rights reserved.
              </div>
              <ul className="subfooter__social">
                {socialLinks.map((link, i) => (
                  <li key={i}>
                    <a href={link.url} target="_blank" rel="noreferrer" title={link.alt}>
                      <img src={link.icon} alt={link.alt} height="40" width="40" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="subfooter__right">
              <ul className="subfooter__external">
                {externalLinks.map((link, i) => (
                  <li key={i}>
                    <a href={link.url} target="_blank" rel="noreferrer" title={link.alt}>
                      <img src={link.icon} alt={link.alt} />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="subfooter__callcenter">
                <a href="#" title="Call Center">
                  <img src="https://www.tblbd.com/sites/default/files/call-center.png" alt="Call Center" height="150" width="150" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer