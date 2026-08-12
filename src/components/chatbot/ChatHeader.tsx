import type { UseChat } from '../../hooks/useChat'
import { TBL_ICON_URL } from '../../data/trustBankData'

const ChatHeader = ({ chat }: { chat: UseChat }) => (
  <div className="chatbot__header">
    <div className="chatbot__header-left">
      <div className="chatbot__avatar">
        <img src={TBL_ICON_URL} alt="Trust Bank" />
      </div>
      <div className="chatbot__header-info">
        <div className="chatbot__header-name">TBL Nondini</div>
        <div className="chatbot__header-status">
          <span className="chatbot__status-dot"></span> Online
          <span
            className={`chatbot__engine-tag ${chat.isLive ? 'is-live' : ''}`}
            title={
              chat.isLive
                ? `Live answers via ${chat.engineMode === 'gemini' ? 'Google Gemini' : 'API'}`
                : 'Demo mode — add a VITE_GEMINI_API_KEY in .env to enable live AI answers'
            }
          >
            {chat.isLive ? 'AI Live' : 'Demo'}
          </span>
        </div>
      </div>
    </div>
    <div className="chatbot__header-right">
      {chat.language !== null && (
        <button
          className="chatbot__lang-btn"
          onClick={chat.showLanguagePicker}
          aria-label="Change language"
          title="Change language"
        >
          <i className="pi pi-globe"></i>
        </button>
      )}
      <button className="chatbot__close" onClick={chat.close} aria-label="Close chat">
        <i className="pi pi-times"></i>
      </button>
    </div>
  </div>
)

export default ChatHeader