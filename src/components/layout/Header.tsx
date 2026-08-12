import { useState } from 'react'
import { megaMenu, logoUrl, MenuItem } from '../../data/trustBankData'
import './Header.scss'

const Header = () => {
  const [openMenu, setOpenMenu] = useState<string | null>(null)
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleMenuEnter = (label: string) => {
    setOpenMenu(label)
  }

  const handleMenuLeave = () => {
    setOpenMenu(null)
  }

  const renderMenuItems = (items: MenuItem[], depth = 0): React.ReactNode => {
    return items.map((item, i) => (
      <li key={i} className={`menu-item depth-${depth} ${item.children ? 'has-children' : ''}`}>
        {item.children ? (
          <>
            <span className="menu-label">{item.label}</span>
            <ul className="submenu">{renderMenuItems(item.children, depth + 1)}</ul>
          </>
        ) : (
          <a href={item.url} className="menu-label" target={item.url?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
            {item.label}
          </a>
        )}
      </li>
    ))
  }

  return (
    <header className="header">
      <div className="container-fluid header__container">
        <div className="header__logo">
          <a href="/" title="Home" rel="home">
            <img src={logoUrl} alt="Trust Bank PLC" />
          </a>
        </div>

        <button
          className="header__hamburger"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Toggle navigation"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <nav className={`header__nav ${mobileOpen ? 'is-open' : ''}`}>
          <ul className="nav-menu">
            {megaMenu.map((item, i) => (
              <li
                key={i}
                className={`nav-item ${item.children ? 'has-mega' : ''} ${openMenu === item.label ? 'is-open' : ''}`}
                onMouseEnter={() => handleMenuEnter(item.label)}
                onMouseLeave={handleMenuLeave}
              >
                {item.children ? (
                  <>
                    <span className="nav-link">{item.label}</span>
                    <div className="mega-menu">
                      <ul className="mega-menu__columns">{renderMenuItems(item.children)}</ul>
                    </div>
                  </>
                ) : (
                  <a href={item.url} className="nav-link">
                    {item.label}
                  </a>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  )
}

export default Header