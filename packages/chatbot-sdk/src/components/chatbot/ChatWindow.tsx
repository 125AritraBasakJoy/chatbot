import type { UseChat } from '../../hooks/useChat'
import { useChatContext } from '../../context'
import ChatHeader from './ChatHeader'
import ChatInput from './ChatInput'
import LanguageSelect from './LanguageSelect'
import MessageList from './MessageList'
import QuickReplies from './QuickReplies'

const ChatWindow = ({ chat }: { chat: UseChat }) => {
  const config = useChatContext()
  const hasUserSent = chat.messages.some((message) => message.sender === 'user')

  return (
    <div className="chatbot__window">
      <ChatHeader chat={chat} />
      {chat.language === null ? (
        <LanguageSelect chat={chat} />
      ) : (
        <>
          <MessageList chat={chat} />
          {!hasUserSent && config.features.quickReplies && (
            <QuickReplies options={config.branding.quickReplies[chat.language]} onSelect={chat.send} />
          )}
          <ChatInput chat={chat} />
        </>
      )}
    </div>
  )
}

export default ChatWindow