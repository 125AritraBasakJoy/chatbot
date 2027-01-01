import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, renderHook, screen, waitFor } from '@testing-library/react'
import { initChat } from '../init'
import { useMicrophoneVolume } from '../hooks/useMicrophoneVolume'
import { useVoiceRecognition } from '../hooks/useVoiceRecognition'
import type { ChatEngine } from '../services/chat/types'

describe('Voice mode, microphone volume, and UI edge cases', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('covers full voice mode flow (start, speak, listen, barge-in, stopSpeaking, exitVoiceMode, language switch)', async () => {
    let lastUtterance: {
      onstart?: () => void
      onend?: () => void
      onerror?: () => void
    } | null = null

    const speechMock = {
      speaking: true,
      cancel: vi.fn(),
      getVoices: vi.fn(() => [
        { lang: 'en-US', name: 'English US' },
        { lang: 'bn-BD', name: 'Bangla BD' },
      ]),
      speak: vi.fn((u) => {
        lastUtterance = u
        u.onstart?.()
      }),
    }
    vi.stubGlobal('speechSynthesis', speechMock)
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        lang = ''
        voice: unknown = null
        onstart?: () => void
        onend?: () => void
        onerror?: () => void
      },
    )

    let activeRec: {
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
      onend: (() => void) | null
      onerror: ((e: { error?: string }) => void) | null
    } | null = null
    const setActiveRec = (r: typeof activeRec) => {
      activeRec = r
    }

    class MockRecognition {
      lang = 'en-US'
      interimResults = true
      continuous = true
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null
      onend: (() => void) | null = null
      onerror: ((e: { error?: string }) => void) | null = null
      start = vi.fn(() => {
        setActiveRec(this)
      })
      stop = vi.fn(() => {
        this.onend?.()
      })
      abort = vi.fn(() => {
        this.onend?.()
      })
    }
    ;(window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = MockRecognition

    const el = document.createElement('div')
    document.body.appendChild(el)

    const engine: ChatEngine = {
      async respond(req) {
        if (req.text === 'err') throw new Error('voice err')
        return { text: 'Voice answer', language: req.language ?? 'en' }
      },
    }

    const instance = initChat({
      container: el,
      shadowDom: false,
      engine,
      languages: ['en', 'fr'],
      branding: {
        name: 'VoiceBot',
        quickReplies: {},
        greeting: {},
        languageConfirm: {},
        voiceWelcome: {},
        placeholders: {},
      },
    })

    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})

    // Open via FAB click
    fireEvent.click(screen.getByLabelText('Open chat'))
    act(() => vi.advanceTimersByTime(650))

    // Select 'fr' (no custom label -> hits fallback label)
    fireEvent.click(screen.getByText('FR').closest('button')!)

    // Enter voice mode
    fireEvent.click(screen.getByLabelText('Voice input'))
    expect(speechMock.speak).toHaveBeenCalled()

    // Stop speaking while bot is speaking
    fireEvent.click(screen.getByLabelText('Stop bot speech response'))

    // Simulate speech recognition result + silence timer -> sends voice message
    act(() => {
      activeRec?.onresult?.({ results: [[{ transcript: 'hello voice' }]] })
      vi.advanceTimersByTime(1300)
    })

    await waitFor(() => {
      expect(screen.getByText('Voice answer')).toBeInTheDocument()
    })

    // Trigger utterance onend & onerror
    act(() => {
      lastUtterance?.onend?.()
      lastUtterance?.onerror?.()
    })

    // Toggle voice while in voice mode (stop recording / start recording)
    const micBtn = screen.getByLabelText(/recording/i)
    fireEvent.click(micBtn)

    // Exit voice mode
    fireEvent.click(screen.getByLabelText('Return to text chat'))

    // Test "change language" via send()
    await act(async () => {
      instance.send('change language')
    })
    expect(screen.getByText('Select your Language')).toBeInTheDocument()

    // Select English when messages already exist (languageConfirm path)
    fireEvent.click(screen.getAllByText('English')[0].closest('button')!)

    // Click change language button in header
    fireEvent.click(screen.getByLabelText('Change language'))
    expect(screen.getByText('Select your Language')).toBeInTheDocument()

    // Close via instance.close() and instance.clearHistory()
    act(() => {
      instance.clearHistory()
      instance.close()
      vi.advanceTimersByTime(450)
    })

    // Closing when already closed is a no-op
    act(() => {
      instance.close()
    })

    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition
  })

  it('covers useMicrophoneVolume with active MediaStream and AudioContext', async () => {
    const stopTrack = vi.fn()
    const closeCtx = vi.fn()
    let binValue = 100

    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: {
        getUserMedia: vi.fn(async () => ({
          getTracks: () => [{ stop: stopTrack }],
        })),
      },
    })

    vi.stubGlobal(
      'AudioContext',
      class {
        state = 'running'
        close = closeCtx
        createMediaStreamSource = () => ({ connect: vi.fn() })
        createAnalyser = () => ({
          fftSize: 0,
          smoothingTimeConstant: 0,
          frequencyBinCount: 16,
          getByteFrequencyData: (arr: Uint8Array) => {
            arr.fill(binValue)
          },
        })
      },
    )

    let rafCb: FrameRequestCallback | null = null
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafCb = cb
      return 1
    })
    vi.stubGlobal('cancelAnimationFrame', vi.fn())

    const { result, rerender, unmount } = renderHook(
      ({ active }) => useMicrophoneVolume(active),
      { initialProps: { active: true } },
    )

    await waitFor(() => {
      expect(result.current.isAudioDetected).toBe(true)
    })

    // Trigger next animation frame with low volume (<= 16)
    binValue = 0
    act(() => {
      rafCb?.(16)
    })
    expect(result.current.isAudioDetected).toBe(false)

    // Deactivate
    rerender({ active: false })
    expect(stopTrack).toHaveBeenCalled()
    expect(closeCtx).toHaveBeenCalled()
    unmount()
  })

  it('covers useVoiceRecognition onerror abort', () => {
    let recInstance: MockRec | null = null
    const setRec = (r: MockRec) => {
      recInstance = r
    }
    class MockRec {
      lang = ''
      interimResults = false
      continuous = false
      onresult = null
      onend = null
      onerror: ((e: { error?: string }) => void) | null = null
      start = vi.fn(() => {
        setRec(this)
      })
      stop = vi.fn()
      abort = vi.fn()
    }
    ;(window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = MockRec

    const { result } = renderHook(() => useVoiceRecognition({ lang: 'en' }))
    act(() => result.current.start())
    act(() => (recInstance as MockRec | null)?.onerror?.({ error: 'no-speech' }))
    expect((recInstance as MockRec | null)?.abort).toHaveBeenCalled()

    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition
  })
})
