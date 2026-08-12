import { Link } from 'react-router-dom'
import { useContent } from '../hooks/useContent'
import PageHeader from '../components/ui/PageHeader'
import StatCard from '../components/ui/StatCard'
import SectionCard from '../components/ui/SectionCard'
import StatusPill from '../components/ui/StatusPill'
import '../styles/session.scss'

const AdminDashboard = () => {
  const { items } = useContent()

  const publishedCount = items.filter((item) => item.status === 'published').length
  const pendingCount = items.filter((item) => item.status === 'pendingReview').length
  const totalVersions = items.reduce((sum, item) => sum + item.history.length, 0)

  const recentItems = [...items]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5)

  return (
    <div className="tbl-session">
      <div className="container-fluid">
        <PageHeader
          title="Admin Console"
          badge="Maker / Checker"
          subtitle="Manage the AI assistant's knowledge base, review pending content, and track publishing workflow."
          actions={
            <Link to="/admin/cockpit" className="button">
              Open Admin Cockpit
            </Link>
          }
        />

        <div className="tbl-session__layout">
          <aside className="tbl-session__sidebar">
            <ul className="tbl-session__nav">
              <li className="tbl-session__nav-item">
                <Link to="/admin" className="is-active">
                  <i className="pi pi-th-large" aria-hidden="true" /> Dashboard
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=library">
                  <i className="pi pi-book" aria-hidden="true" /> Content Library
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=editor">
                  <i className="pi pi-file-edit" aria-hidden="true" /> Editor
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=review">
                  <i className="pi pi-check-square" aria-hidden="true" /> Review Queue
                  {pendingCount > 0 && <span className="tbl-quick-action__badge">{pendingCount}</span>}
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=applications">
                  <i className="pi pi-credit-card" aria-hidden="true" /> Card Applications
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=history">
                  <i className="pi pi-history" aria-hidden="true" /> Revisions
                </Link>
              </li>
            </ul>
          </aside>

          <div className="tbl-session__content">
            <div className="tbl-session__kpi-grid">
              <StatCard
                icon={<i className="pi pi-book" aria-hidden="true" />}
                label="Published docs"
                value={publishedCount}
                trend={`${items.length} total in library`}
              />
              <StatCard
                icon={<i className="pi pi-check-square" aria-hidden="true" />}
                label="Pending review"
                value={pendingCount}
                trend={pendingCount > 0 ? 'Action required' : 'Queue is clear'}
                tone="orange"
              />
              <StatCard
                icon={<i className="pi pi-history" aria-hidden="true" />}
                label="Active versions"
                value={totalVersions}
                trend="Versioning enabled"
                tone="lime"
              />
              <StatCard
                icon={<i className="pi pi-dollar" aria-hidden="true" />}
                label="AI cost estimate"
                value="Low"
                trend="Deflect-before-generate"
                tone="neutral"
              />
            </div>

            <div className="tbl-session__quick-grid">
              <Link to="/admin/cockpit?tab=library" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-book" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Content Library</span>
                <span className="tbl-quick-action__desc">Browse, edit & publish docs</span>
              </Link>
              <Link to="/admin/cockpit?tab=review" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-check-square" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">
                  Review Queue
                  {pendingCount > 0 && <span className="tbl-quick-action__badge">{pendingCount}</span>}
                </span>
                <span className="tbl-quick-action__desc">Maker-checker approvals</span>
              </Link>
              <Link to="/admin/cockpit?tab=editor" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-plus" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">New Document</span>
                <span className="tbl-quick-action__desc">Upload → map → preview → publish</span>
              </Link>
              <Link to="/admin/cockpit?tab=history" className="tbl-quick-action">
                <div className="tbl-quick-action__icon">
                  <i className="pi pi-history" aria-hidden="true" />
                </div>
                <span className="tbl-quick-action__label">Revisions</span>
                <span className="tbl-quick-action__desc">Version history & rollback</span>
              </Link>
            </div>

            <SectionCard title="Recent Activity">
              <ul className="tbl-activity-list">
                {recentItems.map((item) => (
                  <li key={item.id} className="tbl-activity-list__item">
                    <div className="tbl-activity-list__icon">
                      <i className="pi pi-file" aria-hidden="true" />
                    </div>
                    <div className="tbl-activity-list__text">
                      <strong>{item.title}</strong> — {item.category}
                    </div>
                    <StatusPill status={item.status} />
                    <span className="tbl-activity-list__time">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            </SectionCard>

            <div className="tbl-compliance-banner tbl-session__compliance">
              <i className="pi pi-shield" aria-hidden="true" />
              All content stays in-country per Bangladesh Bank Cloud Computing Guidelines —
              no customer data leaves Trust Bank's infrastructure.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard