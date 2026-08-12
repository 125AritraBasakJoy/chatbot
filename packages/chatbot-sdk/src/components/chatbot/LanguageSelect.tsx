import type { UseChat } from '../../hooks/useChat'
import { useChatContext } from '../../context'
import { IconGlobe } from '../icons'

const LanguageSelect = ({ chat }: { chat: UseChat }) => {
  const config = useChatContext()
  if (chat.language !== null || !config.features.languageSelect) return null

  return (
    <div className="chatbot__language-select">
      <div className="chatbot__language-select-icon">
        <IconGlobe />
      </div>
      <h2 className="chatbot__language-select-title">Select your Language</h2>
      <p className="chatbot__language-select-subtitle">আপনার ভাষা নির্বাচন করুন</p>
      <div className="chatbot__language-options">
        <button
          type="button"
          className="chatbot__language-option"
          onClick={() => chat.selectLanguage('bn')}
        >
          <span className="chatbot__language-option-name">বাংলা</span>
          <span className="chatbot__language-option-note">Bangla</span>
        </button>
        <button
          type="button"
          className="chatbot__language-option"
          onClick={() => chat.selectLanguage('en')}
        >
          <span className="chatbot__language-option-name">English</span>
          <span className="chatbot__language-option-note">English</span>
        </button>
      </div>
    </div>
  )
}

export default LanguageSelect