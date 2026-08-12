import { useState } from 'react'
import {
  CONTENT_TYPE_LABELS,
  ContentItem,
  ContentLang,
  ContentType,
  NewContentInput,
} from '../../services/content/types'
import ContentPreview from './ContentPreview'

export interface DocumentEditorProps {
  item: ContentItem | null
  persona: string
  onSave: (input: NewContentInput) => void
  onRequestReview: (id: string) => void
  onCreate: (input: NewContentInput) => void
  onCancel: () => void
}

const DocumentEditor = ({
  item,
  persona,
  onSave,
  onRequestReview,
  onCreate,
  onCancel,
}: DocumentEditorProps) => {
  const isNew = !item
  const [type, setType] = useState<ContentType>(item?.type ?? 'card')
  const [category, setCategory] = useState(item?.category ?? 'cards')
  const [lang, setLang] = useState<ContentLang>(item?.lang ?? 'en')
  const [title, setTitle] = useState(item?.title ?? '')
  const [sourceUrl, setSourceUrl] = useState(item?.sourceUrl ?? 'https://www.tblbd.com')
  const [body, setBody] = useState(item?.body ?? '')

  const handleFile = (file?: File) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const text = String(reader.result ?? '').trim()
      if (text) setBody(text.slice(0, 4000))
    }
    reader.readAsText(file)
  }

  const input: NewContentInput = { type, category, lang, title, body, sourceUrl }

  const canSubmitReview = !isNew && item!.status === 'draft' && persona === 'maker'
  const canSave = persona === 'maker' && title.trim() && body.trim()

  return (
    <div className="cockpit-editor">
      <div className="cockpit-editor__header">
        <h3>{isNew ? 'New document' : `Editing — ${item!.title}`}</h3>
        <div className="cockpit-editor__header-actions">
          {canSubmitReview && (
            <button
              type="button"
              className="button cockpit-btn cockpit-btn--review"
              onClick={() => onRequestReview(item!.id)}
            >
              Submit for review
            </button>
          )}
          <button
            type="button"
            disabled={!canSave}
            className="button"
            onClick={() => (isNew ? onCreate(input) : onSave(input))}
          >
            {isNew ? 'Create draft' : 'Save changes'}
          </button>
          <button type="button" className="cockpit-editor__cancel" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>

      <div className="cockpit-editor__grid">
        <div className="cockpit-editor__form">
          <div className="cockpit-editor__field">
            <label htmlFor="doc-title">Title</label>
            <input
              id="doc-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. New card launch — Trust Premium Card"
            />
          </div>

          <div className="cockpit-editor__row">
            <div className="cockpit-editor__field">
              <label htmlFor="doc-type">Type</label>
              <select
                id="doc-type"
                value={type}
                onChange={(e) => setType(e.target.value as ContentType)}
              >
                {Object.entries(CONTENT_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            </div>

            <div className="cockpit-editor__field">
              <label htmlFor="doc-category">Category</label>
              <input
                id="doc-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="cards, deposit, loans…"
              />
            </div>

            <div className="cockpit-editor__field">
              <label htmlFor="doc-lang">Language</label>
              <select
                id="doc-lang"
                value={lang}
                onChange={(e) => setLang(e.target.value as ContentLang)}
              >
                <option value="en">English</option>
                <option value="bn">Bangla</option>
              </select>
            </div>
          </div>

          <div className="cockpit-editor__field">
            <label htmlFor="doc-url">Source URL</label>
            <input
              id="doc-url"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://www.tblbd.com/…"
            />
          </div>

          <div className="cockpit-editor__field">
            <label htmlFor="doc-body">Body (markdown or plain text)</label>
            <textarea
              id="doc-body"
              rows={12}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe the product/service factually. This text is what the assistant grounds its answers on."
            />
          </div>

          <div className="cockpit-editor__upload">
            <label className="cockpit-editor__upload-label">
              Or upload a text document (.txt / .md)
              <input type="file" accept=".txt,.md,.markdown,text/plain" onChange={(e) => handleFile(e.target.files?.[0])} />
            </label>
          </div>

          <p className="cockpit-editor__hint">
            Saving creates a <strong>draft</strong>. Only after a checker approves it (maker-checker
            flow) does it become <strong>published</strong> and immediately available to the RAG
            assistant — no code or vendor dependency.
          </p>
        </div>

        <div className="cockpit-editor__preview">
          <ContentPreview key={`${isNew ? 'new' : item!.id}-${lang}`} initialQuestion={title} />
        </div>
      </div>
    </div>
  )
}

export default DocumentEditor