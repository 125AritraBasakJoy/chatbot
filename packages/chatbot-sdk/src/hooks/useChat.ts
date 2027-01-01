import { useCallback, useEffect, useRef, useState } from 'react'
import { useChatApiRef, useChatContext } from '../context'
import { useVoiceRecognition } from './useVoiceRecognition'
import { useMicrophoneVolume } from './useMicrophoneVolume'
import { containsBangla, isLanguageSelectionRequest } from '../services/chat/intents/classifier'
import {
  clearChatState,
  loadChatState,
  saveChatState,
} from '../services/storage/persistence'
import { ChatSdkError } from '../utils/errors'
import type {
  ChatAttachment,
  ChatLanguage,
  ChatMessage,
  ChatTurn,
} from '../services/chat/types'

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

  utterance.onstart = () => onStart?.()
  utterance.onend = () => onEnd?.()
  utterance.onerror = () => onEnd?.()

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

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '')
    reader.onerror = () => reject(new Error('Failed to read attachment'))
    reader.readAsDataURL(file)
  })

/**
 * Owns all chat state/logic for the widget: messages, streaming, attachments,
 * persistence, voice mode, and programmatic API bindings.
 */
export const useChat = () => {
  const config = useChatContext()
  const apiRef = useChatApiRef()

  const persisted = useRef(loadChatState(config.persistence))

  const [isOpen, setIsOpen] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [isSpinning, setIsSpinning] = useState(false)
  const [language, setLanguage] = useState<ChatLanguage | null>(
    () => persisted.current?.language ?? startingLanguage(config.features, config.languages),
  )
  const [messages, setMessages] = useState<ChatMessage[]>(
    () => persisted.current?.messages ?? [],
  )
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachment[]>([])
  const [attachmentError, setAttachmentError] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [unreadCount, setUnreadCount] = useState(
    () => (persisted.current?.messages.length ? 0 : 1),
  )
  const [isVoiceMode, setIsVoiceMode] = useState(false)
  const audioState = useMicrophoneVolume(isVoiceMode)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const voiceTranscriptRef = useRef('')
  const abortControllerRef = useRef<AbortController | null>(null)
  const isGenerating = isTyping || messages.some((m) => m.isStreaming)

  const inputRef = useRef(input)
  useEffect(() => {
    inputRef.current = input
  }, [input])

  // Persist state whenever messages or language change
  useEffect(() => {
    saveChatState(config.persistence, { language, messages })
  }, [config.persistence, language, messages])

  const appendBotMessage = useCallback((text: string) => {
    setMessages((prev) => [...prev, botMessage(text)])
    setIsTyping(false)
  }, [])

  // Auto-greeting when a language is pre-selected
  useEffect(() => {
    if (!language) return
    const greetingText =
      config.branding.greeting[language] ?? config.branding.greeting.en ?? ''
    setMessages((prev) => (prev.length === 0 && greetingText ? [botMessage(greetingText)] : prev))
  }, [language, config.branding.greeting])

  const addAttachments = useCallback(
    async (files: File[]) => {
      setAttachmentError(null)
      const items: ChatAttachment[] = []
      for (const file of files) {
        if (file.size > config.maxAttachmentSizeBytes) {
          const maxMb = (config.maxAttachmentSizeBytes / (1024 * 1024)).toFixed(1)
          const msg = `"${file.name}" exceeds the ${maxMb} MB limit.`
          setAttachmentError(msg)
          config.onError?.(new ChatSdkError('VALIDATION_ERROR', msg))
          continue
        }
        if (config.allowedAttachmentTypes && config.allowedAttachmentTypes.length > 0) {
          const allowed = config.allowedAttachmentTypes.some((rule) =>
            rule.endsWith('/*')
              ? file.type.startsWith(rule.slice(0, -1))
              : rule.startsWith('.')
                ? file.name.toLowerCase().endsWith(rule.toLowerCase())
                : file.type === rule,
          )
          if (!allowed) {
            const msg = `"${file.name}" is not an allowed file type.`
            setAttachmentError(msg)
            config.onError?.(new ChatSdkError('VALIDATION_ERROR', msg))
            continue
          }
        }
        let dataUrl: string | undefined
        try {
          dataUrl = await readFileAsDataUrl(file)
        } catch {
          dataUrl = undefined
        }
        items.push({
          id: createId('att'),
          name: file.name,
          type: file.type || 'application/octet-stream',
          size: file.size,
          dataUrl,
        })
      }
      if (items.length > 0) {
        setPendingAttachments((prev) => [...prev, ...items])
      }
    },
    [config],
  )

  const removeAttachment = useCallback((id: string) => {
    setPendingAttachments((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const triggerVoiceReply = useCallback(
    (text: string) => {
      setIsSpeaking(true)
      speakText(
        text,
        language ?? 'en',
        () => {
          setIsSpeaking(false)
          voiceTranscriptRef.current = ''
          startListeningRef.current()
        },
        () => {
          setIsSpeaking(true)
          startListeningRef.current()
        },
      )
    },
    [language],
  )

  const send = useCallback(
    async (text?: string, isVoiceMessage?: boolean) => {
      const messageText = (text ?? input).trim()
      const currentAttachments = pendingAttachments
      if (!messageText && currentAttachments.length === 0) return
      if (isTyping) return

      if (language && messageText && isLanguageSelectionRequest(messageText)) {
        setLanguage(null)
        setInput('')
        return
      }

      const userMessage: ChatMessage = {
        id: createId('user'),
        sender: 'user',
        text: messageText || undefined,
        attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
        timestamp: new Date(),
        isVoice: isVoiceMessage,
      }

      setMessages((prev) => [...prev, userMessage])
      setInput('')
      setPendingAttachments([])
      setIsTyping(true)
      config.onMessageSend?.(userMessage)

      const history: ChatTurn[] = messages
        .filter((message) => message.sender === 'user' || message.text)
        .slice(-12)
        .map((message) => ({
          role: message.sender === 'user' ? 'user' : 'model',
          text: message.text ?? '',
        }))

      const controller = new AbortController()
      abortControllerRef.current = controller

      const requestPayload = {
        text: messageText,
        hasAttachments: currentAttachments.length > 0,
        attachmentNames: currentAttachments.map((a) => a.name),
        attachments: currentAttachments.length > 0 ? currentAttachments : undefined,
        history,
        language: language ?? 'en',
        user: config.getUser?.() ?? null,
        signal: controller.signal,
      }

      try {
        if (config.service.respondStream) {
          const streamId = createId('bot')
          let accumulated = ''
          let created = false
          let finalMessage: ChatMessage | null = null

          for await (const chunk of config.service.respondStream(requestPayload)) {
            if (controller.signal.aborted) break
            if (chunk.textDelta) {
              accumulated += chunk.textDelta
            }
            const nextMsg: ChatMessage = {
              id: streamId,
              sender: 'bot',
              text: accumulated,
              actions: chunk.actions,
              cards: chunk.cards,
              sources: chunk.sources,
              timestamp: new Date(),
              isVoice: isVoiceMessage,
              isStreaming: !chunk.done,
            }
            finalMessage = nextMsg
            setIsTyping(false)
            setMessages((prev) => {
              if (!created) {
                created = true
                return [...prev, nextMsg]
              }
              return prev.map((m) => (m.id === streamId ? { ...m, ...nextMsg } : m))
            })
          }

          if (finalMessage) {
            const settled = { ...finalMessage, isStreaming: false }
            setMessages((prev) => prev.map((m) => (m.id === streamId ? settled : m)))
            config.onMessageReceive?.(settled)
            if (isVoiceMessage && settled.text) {
              triggerVoiceReply(settled.text)
            }
          } else {
            setIsTyping(false)
          }
          return
        }

        const response = await config.service.respond(requestPayload)
        if (controller.signal.aborted) return
        const replyMsg: ChatMessage = {
          id: createId('bot'),
          sender: 'bot',
          text: response.text,
          actions: response.actions,
          cards: response.cards,
          sources: response.sources,
          timestamp: new Date(),
          isVoice: isVoiceMessage,
        }

        setMessages((prev) => [...prev, replyMsg])
        setIsTyping(false)
        config.onMessageReceive?.(replyMsg)

        if (isVoiceMessage) {
          triggerVoiceReply(response.text)
        }
      } catch (error) {
        if (controller.signal.aborted || (error instanceof Error && error.name === 'AbortError')) {
          setIsTyping(false)
          return
        }
        const err = error instanceof Error ? error : new Error('Chat engine error')
        config.onError?.(err)
        const errMsg: ChatMessage = {
          id: createId('bot'),
          sender: 'bot',
          text: genericErrorText,
          timestamp: new Date(),
          isVoice: isVoiceMessage,
          isError: true,
          retryText: messageText || undefined,
        }
        setMessages((prev) => [...prev, errMsg])
        setIsTyping(false)
        if (isVoiceMessage) {
          triggerVoiceReply(genericErrorText)
        }
      } finally {
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null
        }
      }
    },
    [input, pendingAttachments, isTyping, language, messages, config, triggerVoiceReply],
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
      if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) {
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

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' })
  }, [messages, isTyping])

  const selectLanguage = useCallback(
    (selected: ChatLanguage) => {
      setLanguage(selected)
      config.onLanguageChange?.(selected)
      const hasMessages = messages.length > 0
      const confirmText =
        config.branding.languageConfirm[selected] ?? config.branding.languageConfirm.en ?? ''
      const greetText =
        config.branding.greeting[selected] ?? config.branding.greeting.en ?? ''
      appendBotMessage(hasMessages ? confirmText : greetText)
    },
    [messages.length, appendBotMessage, config],
  )

  const showLanguagePicker = useCallback(() => {
    setLanguage(null)
  }, [])

  const clearHistory = useCallback(() => {
    clearChatState(config.persistence)
    const activeLang = language ?? config.languages[0] ?? 'en'
    const greetText =
      config.branding.greeting[activeLang] ?? config.branding.greeting.en ?? ''
    setMessages(language && greetText ? [botMessage(greetText)] : [])
    setPendingAttachments([])
  }, [config.persistence, config.languages, config.branding.greeting, language])

  const toggle = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    setIsSpinning(true)
    if (isOpen) {
      setIsClosing(true)
      config.onClose?.()
      window.setTimeout(() => {
        setIsOpen(false)
        setIsClosing(false)
        setIsSpinning(false)
      }, 400)
    } else {
      setIsOpen(true)
      setUnreadCount(0)
      config.onOpen?.()
      window.setTimeout(() => {
        setIsSpinning(false)
      }, 600)
    }
  }, [isOpen, config])

  const close = useCallback(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel()
    }
    if (!isOpen) return
    setIsSpinning(true)
    setIsClosing(true)
    config.onClose?.()
    window.setTimeout(() => {
      setIsOpen(false)
      setIsClosing(false)
      setIsSpinning(false)
    }, 400)
  }, [isOpen, config])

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
        '🎙️ Voice input is not supported in this browser. Please type your message instead.',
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

      const activeLang = language ?? 'en'
      const welcomeVoiceIntro =
        config.branding.voiceWelcome[activeLang] ?? config.branding.voiceWelcome.en ?? ''

      setIsSpeaking(true)
      speakText(
        welcomeVoiceIntro,
        activeLang,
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

  const stopGenerating = useCallback(() => {
    abortControllerRef.current?.abort()
    abortControllerRef.current = null
    setIsTyping(false)
    setMessages((prev) => prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m)))
  }, [])

  useEffect(() => {
    apiRef.current.open = () => {
      if (!isOpen) toggle()
    }
    apiRef.current.close = close
    apiRef.current.send = send
    apiRef.current.clearHistory = clearHistory
    apiRef.current.stop = stopGenerating
  }, [apiRef, isOpen, toggle, close, send, clearHistory, stopGenerating])

  return {
    isOpen,
    isClosing,
    isSpinning,
    toggle,
    close,
    unreadCount,
    language,
    selectLanguage,
    showLanguagePicker,
    messages,
    isTyping,
    isGenerating,
    stopGenerating,
    messagesEndRef,
    clearHistory,
    pendingAttachments,
    attachmentError,
    addAttachments,
    removeAttachment,
    input,
    setInput,
    send,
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
    engineMode: config.engineMode,
    isLive: config.isLive,
  }
}

export type UseChat = ReturnType<typeof useChat>
