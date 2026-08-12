import { useChatContext } from '../../context'
import Avatar from './Avatar'

const TypingIndicator = () => {
  const config = useChatContext()
  return (
    <div className="chatbot__message chatbot__message--bot">
      <div className="chatbot__message-avatar">
        <Avatar src={config.branding.avatarUrl} alt={config.branding.name} />
      </div>
      <div className="chatbot__bubble chatbot__typing">
        <span></span>
        <span></span>
        <span></span>
      </div>
    </div>
  )
}

export default TypingIndicator