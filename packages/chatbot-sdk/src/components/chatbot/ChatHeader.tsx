import type { UseChat } from '../../hooks/useChat'
import { useChatContext } from '../../context'
import Avatar from './Avatar'
import { IconGlobe, IconTimes, IconTrash } from '../icons'

const ChatHeader = ({ chat }: { chat: UseChat }) => {
  const config = useChatContext()
  const { name, avatarUrl, statusText, liveLabel, demoLabel } = config.branding

  return (
    <div className="chatbot__header">
      <div className="chatbot__header-left">
        <div className="chatbot__avatar">
          <Avatar src={avatarUrl} alt={name} />
        </div>
        <div className="chatbot__header-info">
          <div className="chatbot__header-name">{name}</div>
          <div className="chatbot__header-status">
            <span className="chatbot__status-dot"></span> {statusText}
            <span
              className={`chatbot__engine-tag ${chat.isLive ? 'is-live' : ''}`}
              title={
                chat.isLive
                  ? `Live answers via ${chat.engineMode}`
                  : 'Demo mode — provide an engine to initChat() to enable live answers'
              }
            >
              {chat.isLive ? liveLabel : demoLabel}
            </span>
          </div>
        </div>
      </div>
      <div className="chatbot__header-right">
        {config.features.clearChat && chat.messages.length > 0 && (
          <button
            className="chatbot__lang-btn"
            onClick={chat.clearHistory}
            aria-label="Clear chat"
            title="Clear chat"
            type="button"
          >
            <IconTrash />
          </button>
        )}
        {chat.language !== null && config.features.languageSelect && config.languages.length > 1 && (
          <button
            className="chatbot__lang-btn"
            onClick={chat.showLanguagePicker}
            aria-label="Change language"
            title="Change language"
            type="button"
          >
            <IconGlobe />
          </button>
        )}
        <button
          className="chatbot__close"
          onClick={chat.close}
          aria-label="Close chat"
          type="button"
        >
          <IconTimes />
        </button>
      </div>
    </div>
  )
}

export default ChatHeader
