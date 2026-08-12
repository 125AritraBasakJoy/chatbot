import ChatLauncher from './ChatLauncher'
import ChatWindow from './ChatWindow'
import { useChat } from '../../hooks/useChat'
import './Chatbot.scss'

const Chatbot = () => {
  const chat = useChat()

  return (
    <div
      className={`chatbot ${chat.isOpen ? 'is-open' : ''} ${chat.isClosing ? 'is-closing' : ''}`}
    >
      <ChatWindow chat={chat} />
      <ChatLauncher chat={chat} />
    </div>
  )
}

export default Chatbot