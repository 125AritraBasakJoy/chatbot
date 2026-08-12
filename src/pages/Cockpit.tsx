import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useContent } from '../hooks/useContent'
import { NewContentInput } from '../services/content/types'
import PageHeader from '../components/ui/PageHeader'
import DocumentList from '../components/cockpit/DocumentList'
import DocumentEditor from '../components/cockpit/DocumentEditor'
import ReviewQueue from '../components/cockpit/ReviewQueue'
import VersionHistory from '../components/cockpit/VersionHistory'
import ApplicationList from '../components/cockpit/ApplicationList'
import '../styles/session.scss'
import './Cockpit.scss'

type Tab = 'library' | 'editor' | 'review' | 'applications' | 'history'

const VALID_TABS: Tab[] = ['library', 'editor', 'review', 'applications', 'history']

const Cockpit = () => {
  const content = useContent()
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab') as Tab | null
  const tab: Tab = VALID_TABS.includes(tabParam as Tab) ? (tabParam as Tab) : 'library'
  const [persona, setPersona] = useState<'maker' | 'checker'>('maker')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [historyId, setHistoryId] = useState<string | null>(null)

  const editingItem = editingId ? content.items.find((item) => item.id === editingId) ?? null : null
  const historyItem = historyId ? content.items.find((item) => item.id === historyId) ?? null : null
  const pendingCount = content.items.filter((item) => item.status === 'pendingReview').length

  const changeTab = (next: Tab) => {
    setSearchParams(next === 'library' ? {} : { tab: next }, { replace: true })
  }

  const openNew = () => {
    setEditingId(null)
    changeTab('editor')
  }

  const openEdit = (id: string) => {
    setEditingId(id)
    changeTab('editor')
  }

  const openHistory = (id: string) => {
    setHistoryId(id)
    changeTab('history')
  }

  const handleCreate = (input: NewContentInput) => {
    content.create(input, persona)
    changeTab('library')
  }

  const handleSave = (input: NewContentInput) => {
    if (editingItem) content.update(editingItem.id, input, persona)
    setEditingId(null)
    changeTab('library')
  }

  const handleRequestReview = (id: string) => {
    content.requestReview(id, persona)
    setEditingId(null)
    changeTab('review')
  }

  const handleApprove = (id: string) => {
    content.approve(id, persona)
  }

  const handleReject = (id: string) => {
    if (window.confirm('Reject this item? It returns to draft.')) {
      content.reject(id, persona, 'checker rejected after review')
    }
  }

  const handleRollback = (version: number) => {
    if (historyItem && window.confirm(`Roll back "${historyItem.title}" to version ${version}?`)) {
      content.rollback(historyItem.id, version, persona)
    }
  }

  return (
    <div className="tbl-session">
      <div className="container-fluid">
        <PageHeader
          title="Admin Cockpit"
          badge="Content & AI Governance"
          subtitle="Publish new business content straight into the assistant — upload → map → preview → maker-checker approval → publish."
          actions={
            <div className="cockpit__persona">
              <span className="cockpit__persona-label">Acting as</span>
              <div className="cockpit__persona-switch">
                <button
                  type="button"
                  className={`cockpit__persona-btn ${persona === 'maker' ? 'is-active' : ''}`}
                  onClick={() => setPersona('maker')}
                >
                  Maker
                </button>
                <button
                  type="button"
                  className={`cockpit__persona-btn ${persona === 'checker' ? 'is-active' : ''}`}
                  onClick={() => setPersona('checker')}
                >
                  Checker
                </button>
              </div>
            </div>
          }
        />

        <div className="tbl-session__layout">
          <aside className="tbl-session__sidebar">
            <ul className="tbl-session__nav">
              <li className="tbl-session__nav-item">
                <Link to="/admin">
                  <i className="pi pi-th-large" aria-hidden="true" /> Dashboard
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=library" className={tab === 'library' ? 'is-active' : ''}>
                  <i className="pi pi-book" aria-hidden="true" /> Content Library
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=editor" className={tab === 'editor' ? 'is-active' : ''}>
                  <i className="pi pi-file-edit" aria-hidden="true" /> Editor
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=review" className={tab === 'review' ? 'is-active' : ''}>
                  <i className="pi pi-check-square" aria-hidden="true" /> Review Queue
                  {pendingCount > 0 && <span className="tbl-quick-action__badge">{pendingCount}</span>}
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=applications" className={tab === 'applications' ? 'is-active' : ''}>
                  <i className="pi pi-credit-card" aria-hidden="true" /> Card Applications
                </Link>
              </li>
              <li className="tbl-session__nav-item">
                <Link to="/admin/cockpit?tab=history" className={tab === 'history' ? 'is-active' : ''}>
                  <i className="pi pi-history" aria-hidden="true" /> Revisions
                </Link>
              </li>
            </ul>
          </aside>

          <div className="tbl-session__content">

            <div className="cockpit__body">
              {tab === 'library' && (
                <>
                  <div className="cockpit__new">
                    <button type="button" className="button cockpit-btn" onClick={openNew}>
                      + New document
                    </button>
                  </div>
                  <DocumentList
                    items={content.items}
                    selectedId={editingId ?? historyId}
                    onEdit={openEdit}
                    onHistory={openHistory}
                  />
                </>
              )}

              {tab === 'editor' && (
                <DocumentEditor
                  item={editingItem}
                  persona={persona}
                  onSave={handleSave}
                  onRequestReview={handleRequestReview}
                  onCreate={handleCreate}
                  onCancel={() => changeTab('library')}
                />
              )}

              {tab === 'review' && (
                <ReviewQueue
                  items={content.items}
                  persona={persona}
                  onApprove={handleApprove}
                  onReject={handleReject}
                />
              )}

              {tab === 'applications' && <ApplicationList />}

              {tab === 'history' &&
                (historyItem ? (
                  <VersionHistory
                    item={historyItem}
                    persona={persona}
                    onRollback={handleRollback}
                    onClose={() => setHistoryId(null)}
                  />
                ) : (
                  <p className="cockpit-review__empty">
                    Select a document in the Library and click <strong>History</strong> to view its
                    revisions.
                  </p>
                ))}

              {persona === 'maker' && tab === 'review' && (
                <p className="cockpit__hint">
                  Tip: switch to the <strong>Checker</strong> persona above to approve/reject the queued
                  items — in production makers and checkers are separate authenticated staff.
                </p>
              )}
            </div>

            <div className="tbl-compliance-banner tbl-session__compliance">
              <i className="pi pi-shield" aria-hidden="true" />
              Maker-checker enforced — no direct publish. All content stays in-country per Bangladesh Bank guidelines.
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Cockpit