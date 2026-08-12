import type { UseChat } from '../../hooks/useChat'
import ChatHeader from './ChatHeader'
import ChatInput from './ChatInput'
import LanguageSelect from './LanguageSelect'
import MessageList from './MessageList'
import QuickReplies from './QuickReplies'

const QUICK_REPLIES: Record<'en' | 'bn', string[]> = {
  en: ['Account opening', 'Loan', 'Credit card', 'Branch / ATM', 'Rates', 'Call Center'],
  bn: ['একাউন্ট খোলা', 'লোন', 'ক্রেডিট কার্ড', 'ব্রাঞ্চ / এটিএম', 'রেট', 'কল সেন্টার'],
}

const ChatWindow = ({ chat }: { chat: UseChat }) => {
  const hasUserSent = chat.messages.some((message) => message.sender === 'user')

  return (
    <div className="chatbot__window">
      <ChatHeader chat={chat} />
      {chat.language === null ? (
        <LanguageSelect chat={chat} />
      ) : (
        <>
          <MessageList chat={chat} />
          {!hasUserSent && (
            <QuickReplies options={QUICK_REPLIES[chat.language]} onSelect={chat.send} />
          )}
          <ChatInput chat={chat} />
        </>
      )}
    </div>
  )
}

export default ChatWindow