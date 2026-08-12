import { useChatContext } from '../../context'
import ChatLauncher from './ChatLauncher'
import ChatWindow from './ChatWindow'
import { useChat } from '../../hooks/useChat'

const Chatbot = () => {
  const config = useChatContext()
  const chat = useChat()

  return (
    <div
      className={`chatbot chatbot--${config.position}${chat.isOpen ? ' is-open' : ''}`}
      style={{ zIndex: config.zIndex }}
    >
      <ChatWindow chat={chat} />
      <ChatLauncher chat={chat} />
    </div>
  )
}

export default Chatbot