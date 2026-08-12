import { ContentItem } from '../../services/content/types'

export interface VersionHistoryProps {
  item: ContentItem
  persona: string
  onRollback: (version: number) => void
  onClose: () => void
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  pendingReview: 'In review',
  published: 'Published',
  archived: 'Archived',
}

const VersionHistory = ({ item, persona, onRollback, onClose }: VersionHistoryProps) => {
  const timeline = [...item.history].reverse()

  return (
    <div className="cockpit-history">
      <div className="cockpit-editor__header">
        <h3>Version history — {item.title}</h3>
        <button type="button" className="cockpit-editor__cancel" onClick={onClose}>Close</button>
      </div>

      <p className="cockpit-history__meta">
        Current: <strong>{item.title}</strong> · version {item.version} · status{' '}
        {STATUS_LABEL[item.status]}
      </p>

      {timeline.length === 0 ? (
        <p className="cockpit-review__empty">No version history yet for this item.</p>
      ) : (
        <table className="cockpit-library__table">
          <thead>
            <tr><th>Version</th><th>Title</th><th>Status</th><th>By</th><th>When</th><th>Note</th><th></th></tr>
          </thead>
          <tbody>
            {timeline.map((entry) => (
              <tr key={`${entry.version}-${entry.changedAt}`}>
                <td>v{entry.version}</td>
                <td className="cockpit-history__title">{entry.title}</td>
                <td>{STATUS_LABEL[entry.status] ?? entry.status}</td>
                <td>{entry.changedBy}</td>
                <td>{new Date(entry.changedAt).toLocaleString()}</td>
                <td>{entry.note ?? '—'}</td>
                <td>
                  {persona === 'checker' && entry.version < item.version && (
                    <button
                      type="button"
                      className="cockpit-link-btn"
                      onClick={() => onRollback(entry.version)}
                    >
                      Rollback
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default VersionHistory