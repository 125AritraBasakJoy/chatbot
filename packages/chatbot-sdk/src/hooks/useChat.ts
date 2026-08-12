import { useCallback, useEffect, useRef, useState } from 'react'
import { useChatApiRef, useChatContext } from '../context'
import { useVoiceRecognition } from './useVoiceRecognition'
import { useMicrophoneVolume } from './useMicrophoneVolume'
import { containsBangla, isLanguageSelectionRequest } from '../services/chat/intents/classifier'
import type { ChatLanguage, ChatMessage, ChatTurn } from '../services/chat/types'

let idCounter = 0
const createId = (prefix: string) => `${prefix}-${Date.now()}-${idCounter++}`

const botMessage = (text: string): ChatMessage => ({
  id: createId('bot'),
  sender: 'bot',
  text,
  timestamp: new Date(),
})

const speakText = (
  text: string,
  lang: ChatLanguage,
  onEnd?: () => void,
  onStart?: () => void,
) => {
  if (typeof window === 'undefined' || !window.speechSynthesis) return

  window.speechSynthesis.cancel()

  const effectiveLang = containsBangla(text) ? 'bn' : lang
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = effectiveLang === 'bn' ? 'bn-BD' : 'en-US'

  const voices = window.speechSynthesis.getVoices()
  if (effectiveLang === 'bn') {
    const bnVoice = voices.find(
      (v) =>
        v.lang.includes('bn') ||
        v.lang.includes('BD') ||
        v.name.toLowerCase().includes('bangla') ||
        v.name.toLowerCase().includes('bengali'),
    )
    if (bnVoice) utterance.voice = bnVoice
  } else {
    const enVoice = voices.find((v) => v.lang.includes('en') || v.lang.includes('US'))
    if (enVoice) utterance.voice = enVoice
  }

  utterance.onstart = () => {
    onStart?.()
  }

  utterance.onend = () => {
    onEnd?.()
  }

  utterance.onerror = () => {
    onEnd?.()
  }

  window.speechSynthesis.speak(utterance)
}

/** Decides the starting language: auto-select when only one is enabled. */
const startingLanguage = (
  features: { languageSelect: boolean },
  languages: ChatLanguage[],
): ChatLanguage | null => {
  if (!features.languageSelect) return languages[0] ?? 'en'
  if (languages.length === 1) return languages[0]
  return null
}

const genericErrorText =
  'Sorry, the assistant is temporarily unavailable. Please try again in a moment.'

/**
 * Owns all chat state/logic for the widget. The UI components render exactly
 * what this hook exposes, keeping logic fully testable and replaceable.
 * Reads its config from ChatContext, so engines, identity, and copy are all
 * supplied by the host via initChat().
 */
export const useChat = () => {
  const config = useChatContext()
  const apiRef = useChatApiRef()

  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [language, setLanguage] = useState<ChatLanguage | null>(() =>
    startingLanguage(config.features, config.languages),
  )
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [unreadCount, setUnreadCount] = useState(1)
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const audioState = useMicrophoneVolume(isVoiceMode)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const voiceTranscriptRef = useRef('')

  const inputRef = useRef(input)
  useEffect(() => {
    inputRef.current = input
  }, [input])

  const appendBotMessage = useCallback((text: string) => {
    setMessages((prev) => [...prev, botMessage(text)])
    setIsTyping(false)
  }, [])

  // Auto-greeting when a language is pre-selected (single-language setups).
  useEffect(() => {
    if (!language) return
    setMessages((prev) =>
      prev.length === 0 ? [botMessage(config.branding.greeting[language])] : prev,
    )
  }, [language, config.branding.greeting])

  const send = useCallback(
    async (text?: string, isVoiceMessage?: boolean) => {
      const messageText = (text ?? input).trim()
      if (!messageText) return
      if (isTyping) return

      // "Select your language" — re-open the picker instead of calling the engine.
      if (language && isLanguageSelectionRequest(messageText)) {
        setLanguage(null)
        setInput('')
        return
      }

      const userMessage: ChatMessage = {
        id: createId('user'),
        sender: 'user',
        text: messageText || undefined,
        timestamp: new Date(),
        isVoice: isVoiceMessage,
      }

      setMessages((prev) => [...prev, userMessage])
      setInput('')
      setIsTyping(true)

      const history: ChatTurn[] = messages
        .filter(
          (message) => message.sender === 'user' || message.text,
        )
        .slice(-12)
        .map((message) => ({
          role: message.sender === 'user' ? 'user' : 'model',
          text: message.text ?? '',
        }))

      const user = config.getUser?.() ?? null

      try {
        const response = await config.service.respond({
          text: messageText,
          hasAttachments: false,
          attachmentNames: [],
          history,
          language: language ?? 'en',
          user,
        })

        setMessages((prev) => [
          ...prev,
          {
            id: createId('bot'),
            sender: 'bot',
            text: response.text,
            actions: response.actions,
            sources: response.sources,
            timestamp: new Date(),
            isVoice: isVoiceMessage,
          },
        ])
        setIsTyping(false)
        if (isVoiceMessage) {
          setIsSpeaking(true)
          speakText(
            response.text,
            language ?? 'en',
            () => {
              setIsSpeaking(false)
              voiceTranscriptRef.current = ''
              startListeningRef.current()
            },
            () => {
              setIsSpeaking(true)
              // Re-open mic during bot speech so user can barge-in
              startListeningRef.current()
            },
          )
        }
      } catch (error) {
        console.error('[ChatEngine Error]:', error)
        setMessages((prev) => [
          ...prev,
          {
            id: createId('bot'),
            sender: 'bot',
            text: genericErrorText,
            timestamp: new Date(),
            isVoice: isVoiceMessage,
          },
        ])
        setIsTyping(false)
        if (isVoiceMessage) {
          setIsSpeaking(true)
          speakText(
            genericErrorText,
            language ?? 'en',
            () => {
              setIsSpeaking(false)
              voiceTranscriptRef.current = ''
              startListeningRef.current()
            },
            () => {
              setIsSpeaking(true)
              // Re-open mic during bot speech so user can barge-in
              startListeningRef.current()
            },
          )
        }
      }
    },
    [input, isTyping, language, messages, config],
  )

  const sendRef = useRef(send)
  useEffect(() => {
    sendRef.current = send
  }, [send])

  const startListeningRef = useRef<() => void>(() => {})
  const silenceTimerRef = useRef<number | null>(null)

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current !== null) {
      window.clearTimeout(silenceTimerRef.current)
      silenceTimerRef.current = null
    }
  }

  const {
    supported: voiceSupported,
    isListening,
    start: startListening,
    stop: stopListening,
  } = useVoiceRecognition({
    lang: language,
    onResult: (transcript) => {
      if (typeof window !== 'undefined' && window.speechSynthesis && window.speechSynthesis.speaking) {
        window.speechSynthesis.cancel()
        setIsSpeaking(false)
      }
      voiceTranscriptRef.current = transcript.trim()

      clearSilenceTimer()

      if (transcript.trim().length > 0) {
        silenceTimerRef.current = window.setTimeout(() => {
          const textToSend = voiceTranscriptRef.current.trim()
          if (textToSend) {
            voiceTranscriptRef.current = ''
            stopListening()
            sendRef.current(textToSend, true)
          }
        }, 1200)
      }
    },
    onEnd: () => {
      clearSilenceTimer()
    },
  })

  useEffect(() => {
    startListeningRef.current = startListening
  }, [startListening])

  // Auto scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isTyping])

  const selectLanguage = useCallback(
    (selected: ChatLanguage) => {
      setLanguage(selected)
      const hasMessages = messages.length > 0
      appendBotMessage(hasMessages ? config.branding.languageConfirm[selected] : config.branding.greeting[selected])
    },
    [messages.length, appendBotMessage, config.branding],
  )

  const showLanguagePicker = useCallback(() => {
    setLanguage(null)
  }, [])

  const toggle = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsSpinning(true)
    if (isOpen) {
      setIsClosing(true)
      window.setTimeout(() => {
        setIsOpen(false)
        setIsClosing(false)
        setIsSpinning(false)
      }, 400)
    } else {
      setIsOpen(true)
      setUnreadCount(0)
      window.setTimeout(() => {
        setIsSpinning(false)
      }, 600)
    }
  }, [isOpen])

  const close = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    if (!isOpen) return
    setIsSpinning(true)
    setIsClosing(true)
    window.setTimeout(() => {
      setIsOpen(false)
      setIsClosing(false)
      setIsSpinning(false)
    }, 400)
  }, [isOpen])

  const stopSpeaking = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
    if (isVoiceMode) {
      voiceTranscriptRef.current = ''
      startListeningRef.current()
    }
  }, [isVoiceMode])

  const exitVoiceMode = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
    stopListening()
    setIsVoiceMode(false)
  }, [stopListening])

  const toggleVoice = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
    if (!voiceSupported) {
      appendBotMessage(
        '🎙️ Voice input will be available soon! We are working on integrating voice support in the near future.',
      )
      return
    }
    if (isVoiceMode) {
      if (isListening) {
        stopListening()
      } else {
        voiceTranscriptRef.current = ''
        startListening()
      }
    } else {
      voiceTranscriptRef.current = ''
      setInput('')
      setIsVoiceMode(true)

      const welcomeVoiceIntro = config.branding.voiceWelcome[language ?? 'en']

      setIsSpeaking(true)
      speakText(
        welcomeVoiceIntro,
        language ?? 'en',
        () => {
          setIsSpeaking(false)
          startListening()
        },
        () => setIsSpeaking(true),
      )
    }
  }, [
    voiceSupported,
    isVoiceMode,
    isListening,
    startListening,
    stopListening,
    appendBotMessage,
    language,
    config.branding.voiceWelcome,
  ])

  // Expose programmatic control to the instance returned by initChat().
  useEffect(() => {
    apiRef.current.open = () => {
      if (!isOpen) toggle()
    }
    apiRef.current.close = close
    apiRef.current.send = send
  }, [apiRef, isOpen, toggle, close, send])

  return {
    // window
    isOpen,
    isClosing,
    isSpinning,
    toggle,
    close,
    unreadCount,
    // language
    language,
    selectLanguage,
    showLanguagePicker,
    // messages
    messages,
    isTyping,
    messagesEndRef,
    // composer
    input,
    setInput,
    send,
    // voice
    voiceSupported,
    isListening,
    isSpeaking,
    isVoiceMode,
    isAudioDetected: audioState.isAudioDetected,
    audioData: audioState.audioData,
    audioVolume: audioState.volume,
    toggleVoice,
    stopSpeaking,
    exitVoiceMode,
    // engine mode
    engineMode: config.engineMode,
    isLive: config.isLive,
  }
}

export type UseChat = ReturnType<typeof useChat>