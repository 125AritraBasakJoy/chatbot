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
  const quickReplyOptions =
    chat.language !== null
      ? (config.branding.quickReplies[chat.language] ?? config.branding.quickReplies.en ?? [])
      : []

  return (
    <div className="chatbot__window" role="dialog" aria-label={config.branding.name}>
      <ChatHeader chat={chat} />
      {chat.language === null ? (
        <LanguageSelect chat={chat} />
      ) : (
        <>
          <MessageList chat={chat} />
          {!hasUserSent && config.features.quickReplies && quickReplyOptions.length > 0 && (
            <QuickReplies options={quickReplyOptions} onSelect={(opt) => chat.send(opt)} />
          )}
          <ChatInput chat={chat} />
        </>
      )}
    </div>
  )
}

export default ChatWindow
