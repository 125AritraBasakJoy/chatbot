import type { UseChat } from '../../hooks/useChat'

const LanguageSelect = ({ chat }: { chat: UseChat }) => (
  <div className="chatbot__language-select">
    <div className="chatbot__language-select-icon">
      <i className="pi pi-globe"></i>
    </div>
    <h2 className="chatbot__language-select-title">Select your Language</h2>
    <p className="chatbot__language-select-subtitle">আপনার ভাষা নির্বাচন করুন</p>
    <div className="chatbot__language-options">
      <button
        type="button"
        className={`chatbot__language-option ${chat.language === 'bn' ? 'is-selected' : ''}`}
        onClick={() => chat.selectLanguage('bn')}
      >
        <span className="chatbot__language-option-name">বাংলা</span>
        <span className="chatbot__language-option-note">Bangla</span>
      </button>
      <button
        type="button"
        className={`chatbot__language-option ${chat.language === 'en' ? 'is-selected' : ''}`}
        onClick={() => chat.selectLanguage('en')}
      >
        <span className="chatbot__language-option-name">English</span>
        <span className="chatbot__language-option-note">English</span>
      </button>
    </div>
  </div>
)

export default LanguageSelect