import './ui.scss'

type Status = 'draft' | 'pendingReview' | 'published' | 'archived' | 'active' | 'completed' | 'prepared'

interface StatusPillProps {
  status: Status
  label?: string
}

const StatusPill = ({ status, label }: StatusPillProps) => (
  <span className={`tbl-status-pill tbl-status-pill--${status}`}>
    {label ?? status}
  </span>
)

export default StatusPill