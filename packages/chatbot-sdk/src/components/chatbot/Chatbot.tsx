import { useEffect } from 'react'
import { useChatContext } from '../../context'
import ChatLauncher from './ChatLauncher'
import ChatWindow from './ChatWindow'
import { useChat } from '../../hooks/useChat'

const Chatbot = () => {
  const config = useChatContext()
  const chat = useChat()

  useEffect(() => {
    if (!chat.isOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        chat.close()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [chat])

  return (
    <div
      dir={config.dir}
      className={`chatbot chatbot--${config.position}${chat.isOpen ? ' is-open' : ''}${chat.isClosing ? ' is-closing' : ''}`}
      style={{ zIndex: config.zIndex }}
    >
      <ChatWindow chat={chat} />
      <ChatLauncher chat={chat} />
    </div>
  )
}

export default Chatbot
