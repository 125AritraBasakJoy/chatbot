import { ReactNode } from 'react'
import './ui.scss'

interface EmptyStateProps {
  icon?: ReactNode
  title: string
  description?: string
  action?: ReactNode
}

const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="tbl-empty-state">
    {icon && <div className="tbl-empty-state__icon">{icon}</div>}
    <h4 className="tbl-empty-state__title">{title}</h4>
    {description && <p className="tbl-empty-state__desc">{description}</p>}
    {action && <div className="tbl-empty-state__action">{action}</div>}
  </div>
)

export default EmptyState