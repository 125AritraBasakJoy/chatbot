import { ReactNode } from 'react'
import './ui.scss'

interface PageHeaderProps {
  title: string
  subtitle?: string
  actions?: ReactNode
  badge?: ReactNode
}

const PageHeader = ({ title, subtitle, actions, badge }: PageHeaderProps) => (
  <div className="tbl-page-header">
    <div className="tbl-page-header__text">
      <h1 className="tbl-page-header__title">
        {title}
        {badge && <span className="tbl-page-header__badge">{badge}</span>}
      </h1>
      {subtitle && <p className="tbl-page-header__subtitle">{subtitle}</p>}
    </div>
    {actions && <div className="tbl-page-header__actions">{actions}</div>}
  </div>
)

export default PageHeader