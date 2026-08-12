import { useState } from 'react'
import { ContentItem, ContentType, CONTENT_TYPE_LABELS } from '../../services/content/types'

export interface DocumentListProps {
  items: ContentItem[]
  onEdit: (id: string) => void
  onHistory: (id: string) => void
  selectedId: string | null
}

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  pendingReview: 'In review',
  published: 'Published',
  archived: 'Archived',
}

const DocumentList = ({ items, onEdit, onHistory, selectedId }: DocumentListProps) => {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'all' | ContentType>('all')
  const [status, setStatus] = useState<'all' | ContentItem['status']>('all')

  const filtered = items.filter((item) => {
    if (type !== 'all' && item.type !== type) return false
    if (status !== 'all' && item.status !== status) return false
    const q = search.trim().toLowerCase()
    if (q && !`${item.title} ${item.category}`.toLowerCase().includes(q)) return false
    return true
  })

  return (
    <div className="cockpit-library">
      <div className="cockpit-library__filters">
        <input
          type="search"
          placeholder="Search documents…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={type} onChange={(e) => setType(e.target.value as 'all' | ContentType)}>
          <option value="all">All types</option>
          {Object.entries(CONTENT_TYPE_LABELS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value as 'all' | ContentItem['status'])}>
          <option value="all">All statuses</option>
          <option value="draft">Draft</option>
          <option value="pendingReview">In review</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <table className="cockpit-library__table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Type</th>
            <th>Lang</th>
            <th>Status</th>
            <th>Version</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((item) => (
            <tr key={item.id} className={item.id === selectedId ? 'is-selected' : ''}>
              <td>{item.title}</td>
              <td>{CONTENT_TYPE_LABELS[item.type]}</td>
              <td>{item.lang === 'bn' ? 'বাংলা' : 'EN'}</td>
              <td><span className={`cockpit-pill cockpit-pill--${item.status}`}>{STATUS_LABEL[item.status]}</span></td>
              <td>{item.version}</td>
              <td className="cockpit-library__actions">
                <button type="button" className="cockpit-link-btn" onClick={() => onEdit(item.id)}>Edit</button>
                <button type="button" className="cockpit-link-btn" onClick={() => onHistory(item.id)}>History</button>
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr><td colSpan={6}>No documents match the current filters.</td></tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DocumentList