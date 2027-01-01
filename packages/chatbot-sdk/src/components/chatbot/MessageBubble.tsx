import type { ReactNode } from 'react'
import type {
  ChatAction,
  ChatAttachment,
  ChatCard,
  ChatCitation,
  ChatMessage,
} from '../../services/chat/types'
import { useChatContext } from '../../context'
import { sanitizeUrl } from '../../utils/sanitize'
import Avatar from './Avatar'

const MiniWaveform = ({ color }: { color: string }) => (
  <div className="chatbot__mini-waveform">
    {Array.from({ length: 15 }).map((_, i) => {
      const height = Math.max(3, 14 - Math.abs(i - 7) * 1.5)
      return (
        <span
          key={i}
          className="chatbot__mini-bar"
          style={{ height: `${height}px`, backgroundColor: color }}
        />
      )
    })}
  </div>
)

const renderInline = (line: string, keyPrefix: string): ReactNode[] => {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[([^\]]+)\]\(([^\s)]+)\))/g
  const parts: ReactNode[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tokenRegex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={`${keyPrefix}-b-${match.index}`}>{token.slice(2, -2)}</strong>)
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={`${keyPrefix}-c-${match.index}`}>{token.slice(1, -1)}</code>)
    } else if (match[2] && match[3]) {
      const safeHref = sanitizeUrl(match[3])
      if (safeHref) {
        parts.push(
          <a
            key={`${keyPrefix}-a-${match.index}`}
            href={safeHref}
            target="_blank"
            rel="noreferrer"
          >
            {match[2]}
          </a>,
        )
      } else {
        parts.push(match[2])
      }
    }
    lastIndex = tokenRegex.lastIndex
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex))
  }
  return parts
}

const RichText = ({ text }: { text: string }) => {
  const lines = text.split('\n')
  return (
    <div className="chatbot__text">
      {lines.map((line, idx) => (
        <span key={idx}>
          {renderInline(line, `l-${idx}`)}
          {idx < lines.length - 1 && <br />}
        </span>
      ))}
    </div>
  )
}

const ActionButtons = ({
  actions,
  onActionClick,
}: {
  actions: ChatAction[]
  onActionClick?: (action: ChatAction) => void
}) => (
  <div className="chatbot__actions">
    {actions.map((action) => {
      const safeUrl = sanitizeUrl(action.url)
      return action.payload || !safeUrl ? (
        <button
          key={action.id}
          type="button"
          className={`chatbot__action chatbot__action--${action.kind}`}
          onClick={() => onActionClick?.(action)}
        >
          {action.label}
        </button>
      ) : (
        <a
          key={action.id}
          href={safeUrl}
          className={`chatbot__action chatbot__action--${action.kind}`}
          onClick={() => onActionClick?.(action)}
        >
          {action.label}
        </a>
      )
    })}
  </div>
)

const CardList = ({
  cards,
  onActionClick,
}: {
  cards: ChatCard[]
  onActionClick?: (action: ChatAction) => void
}) => (
  <div className="chatbot__cards">
    {cards.map((card) => (
      <div key={card.id} className="chatbot__card">
        {card.imageUrl && (
          <img src={card.imageUrl} alt={card.title} className="chatbot__card-img" />
        )}
        <div className="chatbot__card-body">
          <div className="chatbot__card-top">
            <div className="chatbot__card-title">{card.title}</div>
            {card.badge && <span className="chatbot__card-badge">{card.badge}</span>}
          </div>
          {card.subtitle && <div className="chatbot__card-subtitle">{card.subtitle}</div>}
          {card.price && <div className="chatbot__card-price">{card.price}</div>}
          {card.actions && card.actions.length > 0 && (
            <ActionButtons actions={card.actions} onActionClick={onActionClick} />
          )}
        </div>
      </div>
    ))}
  </div>
)

const AttachmentList = ({ attachments }: { attachments: ChatAttachment[] }) => (
  <div className="chatbot__attachments">
    {attachments.map((att) =>
      att.type.startsWith('image/') && att.dataUrl ? (
        <img
          key={att.id}
          src={att.dataUrl}
          alt={att.name}
          className="chatbot__attachment-img"
        />
      ) : (
        <span key={att.id} className="chatbot__attachment-chip">
          📎 {att.name}
        </span>
      ),
    )}
  </div>
)

const Sources = ({ sources }: { sources: ChatCitation[] }) => (
  <div className="chatbot__sources">
    <span className="chatbot__sources-label">Sources</span>
    <ul className="chatbot__sources-list">
      {sources.map((source, i) => {
        const safeUrl = sanitizeUrl(source.url)
        return (
          <li key={i}>
            {safeUrl ? (
              <a href={safeUrl} target="_blank" rel="noreferrer">
                {source.title}
              </a>
            ) : (
              <span>{source.title}</span>
            )}
          </li>
        )
      })}
    </ul>
  </div>
)

const MessageBubble = ({
  message,
  onRetry,
}: {
  message: ChatMessage
  onRetry?: (text: string) => void
}) => {
  const config = useChatContext()
  const isBot = message.sender === 'bot'
  const isVoice = !!message.isVoice

  return (
    <div className={`chatbot__message chatbot__message--${isBot ? 'bot' : 'user'}`}>
      {isBot && (
        <div className="chatbot__message-avatar">
          <Avatar src={config.branding.avatarUrl} alt={config.branding.name} />
        </div>
      )}
      <div className={`chatbot__bubble ${isVoice ? (isBot ? 'is-voice-bot' : 'is-voice-user') : ''}`}>
        {message.attachments && message.attachments.length > 0 && (
          <AttachmentList attachments={message.attachments} />
        )}

        {message.text && <RichText text={message.text} />}

        {message.cards && message.cards.length > 0 && (
          <CardList cards={message.cards} onActionClick={config.onActionClick} />
        )}

        {message.actions && message.actions.length > 0 && (
          <ActionButtons actions={message.actions} onActionClick={config.onActionClick} />
        )}

        {message.sources && message.sources.length > 0 && <Sources sources={message.sources} />}

        {message.isError && message.retryText && onRetry && (
          <button
            type="button"
            className="chatbot__retry-btn"
            onClick={() => onRetry(message.retryText!)}
          >
            Retry
          </button>
        )}

        <div className="chatbot__bubble-meta">
          {isVoice && <MiniWaveform color={isBot ? '#7c3aed' : '#2563eb'} />}

          <div className="chatbot__time">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageBubble
