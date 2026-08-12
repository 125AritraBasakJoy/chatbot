import { useState } from 'react'
import { contentRepository } from '../../services/content/ContentRepository'
import { retrieveDocuments, snippet } from '../../services/chat/retrieval/retrieval'
import { RetrievedDoc } from '../../services/chat/retrieval/retrieval'

export interface ContentPreviewProps {
  initialQuestion?: string
}

/**
 * "How the assistant would answer" — runs the live RAG retrieval for a sample
 * question against the CURRENT corpus, showing exactly what a visitor gets.
 */
const ContentPreview = ({ initialQuestion }: ContentPreviewProps) => {
  const [question, setQuestion] = useState(initialQuestion ?? '')
  const [hits, setHits] = useState<RetrievedDoc[] | null>(null)
  const [ranQuery, setRanQuery] = useState('')

  const run = () => {
    const next = retrieveDocuments(question, contentRepository.published(), 3)
    setHits(next)
    setRanQuery(question.trim())
  }

  return (
    <div className="cockpit-preview">
      <h4 className="cockpit-preview__title">Preview &amp; RAG grounding</h4>
      <div className="cockpit-preview__row">
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Sample question a customer might ask…"
        />
        <button type="button" className="button cockpit-preview__run" onClick={run}>
          Check answer
        </button>
      </div>

      {hits !== null && (
        <div className="cockpit-preview__result">
          {hits.length === 0 ? (
            <p className="cockpit-preview__none">
              No document matched &ldquo;{ranQuery}&rdquo;. The assistant would ask the customer
              to call 16201 / visit a branch.
            </p>
          ) : (
            <ol className="cockpit-preview__hits">
              {hits.map((hit) => (
                <li key={hit.item.id}>
                  <span className="cockpit-preview__hit-title">
                    {hit.item.title} <em>(score {hit.score.toFixed(1)})</em>
                  </span>
                  <p className="cockpit-preview__hit-body">{snippet(hit.item.body, 220)}</p>
                  <a href={hit.item.sourceUrl} target="_blank" rel="noreferrer">
                    {hit.item.sourceUrl}
                  </a>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  )
}

export default ContentPreview