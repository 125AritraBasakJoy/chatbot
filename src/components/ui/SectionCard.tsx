import { ReactNode } from 'react'
import './ui.scss'

interface SectionCardProps {
  title?: string
  actions?: ReactNode
  children: ReactNode
  className?: string
}

const SectionCard = ({ title, actions, children, className = '' }: SectionCardProps) => (
  <div className={`tbl-section-card ${className}`}>
    {(title || actions) && (
      <div className="tbl-section-card__header">
        {title && <h3 className="tbl-section-card__title">{title}</h3>}
        {actions && <div className="tbl-section-card__actions">{actions}</div>}
      </div>
    )}
    <div className="tbl-section-card__body">{children}</div>
  </div>
)

export default SectionCard