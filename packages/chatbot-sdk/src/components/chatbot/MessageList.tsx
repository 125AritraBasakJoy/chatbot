import type { UseChat } from '../../hooks/useChat'
import MessageBubble from './MessageBubble'
import TypingIndicator from './TypingIndicator'

const MessageList = ({ chat }: { chat: UseChat }) => (
  <div className="chatbot__messages" role="log" aria-live="polite" aria-relevant="additions">
    {chat.messages.map((message) => (
      <MessageBubble
        key={message.id}
        message={message}
        onRetry={(text) => void chat.send(text)}
      />
    ))}
    {chat.isTyping && <TypingIndicator />}
    <div ref={chat.messagesEndRef} />
  </div>
)

export default MessageList
