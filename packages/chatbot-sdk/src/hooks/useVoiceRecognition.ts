import { useCallback, useEffect, useRef, useState } from 'react'

import type { ChatLanguage } from '../services/chat/types'

interface UseVoiceRecognitionOptions {
  lang?: ChatLanguage | null
  onResult?: (transcript: string) => void
  onEnd?: () => void
}

interface RecognitionEvent {
  results: ArrayLike<ArrayLike<{ transcript: string }>>
}

interface RecognitionLike {
  lang: string
  interimResults: boolean
  continuous: boolean
  start: () => void
  stop: () => void
  abort: () => void
  onresult: ((event: RecognitionEvent) => void) | null
  onend: (() => void) | null
  onerror: ((event: { error?: string }) => void) | null
}

type RecognitionCtor = new () => RecognitionLike

const getRecognitionCtor = (): RecognitionCtor | null => {
  if (typeof window === 'undefined') return null
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor
    webkitSpeechRecognition?: RecognitionCtor
  }
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null
}

/**
 * Structural slot for voice input. Uses the browser Web Speech API (Chrome /
 * Edge / Safari) when available. The mic button in the chat header delegates
 * here, so wiring a real speech backend later is a drop-in change.
 */
export const useVoiceRecognition = ({ lang, onResult, onEnd }: UseVoiceRecognitionOptions = {}) => {
  const [supported] = useState(() => getRecognitionCtor() !== null)
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef<RecognitionLike | null>(null)
  const onResultRef = useRef(onResult)
  const onEndRef = useRef(onEnd)

  useEffect(() => {
    onResultRef.current = onResult
  }, [onResult])

  useEffect(() => {
    onEndRef.current = onEnd
  }, [onEnd])

  const start = useCallback(() => {
    if (!supported || recognitionRef.current) return
    const Recognition = getRecognitionCtor()
    if (!Recognition) return

    const recognition = new Recognition()
    recognition.lang = lang === 'bn' ? 'bn-BD' : 'en-US'
    recognition.interimResults = true
    recognition.continuous = true

    recognition.onresult = (event) => {
      let transcript = ''
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i]?.[0]?.transcript ?? ''
      }
      if (transcript) onResultRef.current?.(transcript)
    }

    recognition.onend = () => {
      recognitionRef.current = null
      setIsListening(false)
      onEndRef.current?.()
    }

    recognition.onerror = () => {
      recognition.abort()
    }

    recognitionRef.current = recognition
    setIsListening(true)
    recognition.start()
  }, [supported])

  const stop = useCallback(() => {
    recognitionRef.current?.stop()
  }, [])

  useEffect(
    () => () => {
      recognitionRef.current?.abort()
    },
    [],
  )

  return { supported, isListening, start, stop }
}