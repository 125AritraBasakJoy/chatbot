import type { ChatAction, ChatCitation, ChatMessage } from '../../services/chat/types'
import { useChatContext } from '../../context'
import Avatar from './Avatar'

const MiniWaveform = ({ color }: { color: string }) => {
  return (
    <div className="chatbot__mini-waveform">
      {Array.from({ length: 15 }).map((_, i) => {
        const height = Math.max(3, 14 - Math.abs(i - 7) * 1.5)
        return (
          <span
            key={i}
            className="chatbot__mini-bar"
            style={{
              height: `${height}px`,
              backgroundColor: color,
            }}
          />
        )
      })}
    </div>
  )
}

const ActionButtons = ({ actions }: { actions: ChatAction[] }) => (
  <div className="chatbot__actions">
    {actions.map((action) => (
      <a
        key={action.id}
        href={action.url}
        className={`chatbot__action chatbot__action--${action.kind}`}
      >
        {action.label}
      </a>
    ))}
  </div>
)

const Sources = ({ sources }: { sources: ChatCitation[] }) => (
  <div className="chatbot__sources">
    <span className="chatbot__sources-label">Sources</span>
    <ul className="chatbot__sources-list">
      {sources.map((source, i) => (
        <li key={i}>
          <a href={source.url} target="_blank" rel="noreferrer">
            {source.title}
          </a>
        </li>
      ))}
    </ul>
  </div>
)

const MessageBubble = ({ message }: { message: ChatMessage }) => {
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
        {message.text && <div className="chatbot__text">{message.text}</div>}

        {message.actions && message.actions.length > 0 && <ActionButtons actions={message.actions} />}

        {message.sources && message.sources.length > 0 && <Sources sources={message.sources} />}

        <div className="chatbot__bubble-meta">
          {isVoice && (
            <MiniWaveform color={isBot ? '#7c3aed' : '#2563eb'} />
          )}

          <div className="chatbot__time">
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MessageBubble