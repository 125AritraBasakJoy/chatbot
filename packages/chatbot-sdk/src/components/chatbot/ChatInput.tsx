import { useRef, type ChangeEvent, type KeyboardEvent } from 'react'
import type { UseChat } from '../../hooks/useChat'
import { useChatContext } from '../../context'
import {
  IconMicrophone,
  IconPaperclip,
  IconSend,
  IconStopCircle,
  IconTimes,
} from '../icons'

const ChatInput = ({ chat }: { chat: UseChat }) => {
  const config = useChatContext()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      chat.send()
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files.length > 0) {
      void chat.addAttachments(Array.from(files))
    }
    event.target.value = ''
  }

  const showSendButton =
    !chat.isGenerating && (chat.input.trim().length > 0 || chat.pendingAttachments.length > 0)
  const placeholder =
    config.branding.placeholders[chat.language ?? 'en'] ??
    config.branding.placeholders.en ??
    'Type your message...'

  return (
    <div className="chatbot__input-area">
      {chat.attachmentError && (
        <div className="chatbot__attachment-error" role="alert">
          {chat.attachmentError}
        </div>
      )}
      {!chat.isVoiceMode && chat.pendingAttachments.length > 0 && (
        <div className="chatbot__pending-attachments">
          {chat.pendingAttachments.map((att) => (
            <span key={att.id} className="chatbot__pending-chip">
              <span className="chatbot__pending-name">{att.name}</span>
              <button
                type="button"
                className="chatbot__pending-remove"
                onClick={() => chat.removeAttachment(att.id)}
                aria-label={`Remove ${att.name}`}
              >
                <IconTimes />
              </button>
            </span>
          ))}
        </div>
      )}

      {chat.isVoiceMode ? (
        <div className="chatbot__voice-container">
          <button
            className="chatbot__voice-close-btn"
            onClick={chat.exitVoiceMode}
            title="Return to text chat"
            aria-label="Return to text chat"
            type="button"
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
                    style={{ height: `${height}px` }}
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
              type="button"
            >
              <IconStopCircle />
            </button>
          ) : (
            <button
              className={`chatbot__voice-mic-btn ${chat.isListening ? 'is-active' : ''}`}
              onClick={chat.toggleVoice}
              aria-label={chat.isListening ? 'Stop recording and send' : 'Start recording'}
              title={chat.isListening ? 'Stop recording and send' : 'Start recording'}
              type="button"
            >
              <IconMicrophone />
            </button>
          )}
        </div>
      ) : (
        <div className="chatbot__input-group">
          {config.features.attachments && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="chatbot__file-input"
                onChange={handleFileChange}
                aria-label="Attach files"
              />
              <button
                className="chatbot__tool-btn"
                onClick={() => fileInputRef.current?.click()}
                title="Attach file"
                aria-label="Attach file"
                type="button"
              >
                <IconPaperclip />
              </button>
            </>
          )}

          {config.features.voice && (
            <button
              className="chatbot__tool-btn"
              onClick={chat.toggleVoice}
              title={chat.voiceSupported ? 'Voice input' : 'Voice input (unsupported)'}
              aria-label="Voice input"
              type="button"
            >
              <IconMicrophone />
            </button>
          )}

          <input
            type="text"
            className="chatbot__input"
            placeholder={placeholder}
            value={chat.input}
            onChange={(event) => chat.setInput(event.target.value)}
            onKeyDown={handleKeyDown}
          />

          {chat.isGenerating ? (
            <button
              className="chatbot__send-btn chatbot__stop-btn"
              onClick={chat.stopGenerating}
              aria-label="Stop generating"
              title="Stop generating"
              type="button"
            >
              <IconStopCircle />
            </button>
          ) : (
            showSendButton && (
              <button
                className="chatbot__send-btn"
                onClick={() => chat.send()}
                aria-label="Send message"
                type="button"
              >
                <IconSend />
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}

export default ChatInput
