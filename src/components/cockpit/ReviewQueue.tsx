import { ContentItem } from '../../services/content/types'

export interface ReviewQueueProps {
  items: ContentItem[]
  persona: 'maker' | 'checker'
  onApprove: (id: string) => void
  onReject: (id: string) => void
}

const ReviewQueue = ({ items, persona, onApprove, onReject }: ReviewQueueProps) => {
  const pending = items.filter((item) => item.status === 'pendingReview')

  if (pending.length === 0) {
    return <p className="cockpit-review__empty">Nothing awaiting review. Maker submissions will appear here.</p>
  }

  return (
    <div className="cockpit-review">
      <p className="cockpit-review__note">
        Currently acting as <strong>{persona}</strong>. {persona === 'maker'
          ? 'Makers submit drafts; they do not approve their own content.'
          : 'Only the checker can approve (publish) or reject items.'}
      </p>
      <table className="cockpit-library__table">
        <thead>
          <tr><th>Title</th><th>Type</th><th>Lang</th><th>Version</th><th>Submitted</th><th>Action</th></tr>
        </thead>
        <tbody>
          {pending.map((item) => (
            <tr key={item.id}>
              <td>{item.title}</td>
              <td>{item.type}</td>
              <td>{item.lang === 'bn' ? 'বাংলা' : 'EN'}</td>
              <td>{item.version}</td>
              <td>{new Date(item.history[item.history.length - 1]?.changedAt ?? item.createdAt).toLocaleString()}</td>
              <td>
                {persona === 'checker' ? (
                  <span className="cockpit-review__actions">
                    <button type="button" className="cockpit-link-btn" onClick={() => onApprove(item.id)}>Approve &amp; publish</button>
                    <button type="button" className="cockpit-link-btn is-danger" onClick={() => onReject(item.id)}>Reject</button>
                  </span>
                ) : (
                  <em>Waiting for checker</em>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default ReviewQueue