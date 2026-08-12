import { ReactNode } from 'react'
import './ui.scss'

interface StatCardProps {
  icon?: ReactNode
  label: string
  value: ReactNode
  trend?: string
  tone?: 'green' | 'orange' | 'lime' | 'neutral'
}

const StatCard = ({ icon, label, value, trend, tone = 'green' }: StatCardProps) => (
  <div className={`tbl-stat-card tbl-stat-card--${tone}`}>
    {icon && <div className="tbl-stat-card__icon">{icon}</div>}
    <div className="tbl-stat-card__body">
      <span className="tbl-stat-card__label">{label}</span>
      <span className="tbl-stat-card__value">{value}</span>
      {trend && <span className="tbl-stat-card__trend">{trend}</span>}
    </div>
  </div>
)

export default StatCard