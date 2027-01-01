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
      <p className="chatbot__language-select-subtitle">Choose a language to continue</p>
      <div className="chatbot__language-options">
        {config.languages.map((langCode) => {
          const label = config.branding.languageLabels[langCode] ?? {
            native: langCode.toUpperCase(),
          }
          return (
            <button
              key={langCode}
              type="button"
              className="chatbot__language-option"
              onClick={() => chat.selectLanguage(langCode)}
            >
              <span className="chatbot__language-option-name">{label.native}</span>
              {label.note && (
                <span className="chatbot__language-option-note">{label.note}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default LanguageSelect
