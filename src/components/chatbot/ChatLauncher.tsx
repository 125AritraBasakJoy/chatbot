import type { UseChat } from '../../hooks/useChat'

const ChatLauncher = ({ chat }: { chat: UseChat }) => (
  <button
    className={`chatbot__fab ${chat.isSpinning ? 'is-spinning' : ''}`}
    onClick={chat.toggle}
    aria-label={chat.isOpen ? 'Close chat' : 'Open chat'}
    title={chat.isOpen ? 'Close chat' : 'Open chat'}
  >
    <div className="chatbot__fab-icon">
      {chat.isOpen || chat.isClosing ? <i className="pi pi-times"></i> : <i className="pi pi-comments"></i>}
    </div>
    {!chat.isOpen && chat.unreadCount > 0 && (
      <span className="chatbot__badge">{chat.unreadCount}</span>
    )}
  </button>
)

export default ChatLauncher