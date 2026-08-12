import type { KeyboardEvent } from 'react'
import type { UseChat } from '../../hooks/useChat'
import { useChatContext } from '../../context'
import { IconMicrophone, IconSend, IconStopCircle, IconTimes } from '../icons'

const PLACEHOLDERS: Record<'en' | 'bn', string> = {
  en: 'Type your message...',
  bn: 'আপনার বার্তা লিখুন...',
}

const ChatInput = ({ chat }: { chat: UseChat }) => {
  const config = useChatContext()
  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      chat.send()
    }
  }

  const showSendButton = chat.input.trim().length > 0

  return (
    <div className="chatbot__input-area">
      {chat.isVoiceMode ? (
        <div className="chatbot__voice-container">
          <button
            className="chatbot__voice-close-btn"
            onClick={chat.exitVoiceMode}
            title="Return to text chat"
            aria-label="Return to text chat"
          >
            <IconTimes />
          </button>
          <div className="chatbot__voice-waveform-container">
            <div className="chatbot__voice-waveform">
              {Array.from({ length: 35 }).map((_, i) => {
                const val = chat.audioData?.[i] ?? 0
                const height = 4 + Math.round(val * 26)
                return (
                  <span
                    key={i}
                    className="chatbot__waveform-bar"
                    style={{
                      height: `${height}px`,
                    }}
                  />
                )
              })}
            </div>
          </div>
          {chat.isSpeaking ? (
            <button
              className="chatbot__voice-mic-btn is-speaking"
              onClick={chat.stopSpeaking}
              aria-label="Stop bot speech response"
              title="Stop bot speech response"
            >
              <IconStopCircle />
            </button>
          ) : (
            <button
              className={`chatbot__voice-mic-btn ${chat.isListening ? 'is-active' : ''}`}
              onClick={chat.toggleVoice}
              aria-label={chat.isListening ? 'Stop recording and send' : 'Start recording'}
              title={chat.isListening ? 'Stop recording and send' : 'Start recording'}
            >
              <IconMicrophone />
            </button>
          )}
        </div>
      ) : (
        <div className="chatbot__input-group">
          {config.features.voice && (
            <button
              className="chatbot__tool-btn"
              onClick={chat.toggleVoice}
              title={chat.voiceSupported ? 'Voice input' : 'Voice input (coming soon)'}
              aria-label="Voice input"
            >
              <IconMicrophone />
            </button>
          )}

          <input
            type="text"
            className="chatbot__input"
            placeholder={PLACEHOLDERS[chat.language ?? 'en']}
            value={chat.input}
            onChange={(event) => chat.setInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          {showSendButton && (
            <button
              className="chatbot__send-btn"
              onClick={() => chat.send()}
              aria-label="Send message"
            >
              <IconSend />
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default ChatInput