import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen, waitFor } from '@testing-library/react'
import { initChat } from '../init'
import { ApiEngine } from '../services/chat/engine/ApiEngine'
import { saveChatState } from '../services/storage/persistence'
import type { ChatEngine } from '../services/chat/types'

describe('Final 100% coverage cases', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('covers ApiEngine timeout abort and persistence SSR save', async () => {
    const fetchMock = vi.fn(
      (_url: string, init?: { signal?: AbortSignal }) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener('abort', () => reject(new Error('Aborted')))
        }),
    )
    vi.stubGlobal('fetch', fetchMock)

    const api = new ApiEngine({ endpoint: '/api', timeoutMs: 10 })
    const promise = api.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] })
    const assertion = expect(promise).rejects.toThrow('Aborted')
    await vi.advanceTimersByTimeAsync(20)
    await assertion

    const origWindow = globalThis.window
    vi.stubGlobal('window', undefined)
    saveChatState({ enabled: true }, { language: 'en', messages: [] })
    vi.stubGlobal('window', origWindow)
  })

  it('covers FileReader error, isTyping guard, voice error, voice resume, and Bangla TTS', async () => {
    vi.stubGlobal('speechSynthesis', {
      speaking: false,
      cancel: vi.fn(),
      getVoices: vi.fn(() => [{ lang: 'bn-BD', name: 'Bangla' }]),
      speak: vi.fn((u) => {
        u.onstart?.()
        u.onend?.()
      }),
    })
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
    } | null = null
    const setActiveRec = (r: typeof activeRec) => {
      activeRec = r
    }

    class MockRec {
      lang = ''
      interimResults = true
      continuous = true
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null
      onend: (() => void) | null = null
      onerror = null
      start = vi.fn(() => {
        setActiveRec(this)
      })
      stop = vi.fn(() => this.onend?.())
      abort = vi.fn()
    }
    ;(window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = MockRec

    // FileReader error mock
    vi.stubGlobal(
      'FileReader',
      class {
        result = null
        onload: (() => void) | null = null
        onerror: (() => void) | null = null
        readAsDataURL() {
          this.onerror?.()
        }
      },
    )

    let resolvePending: ((v: { text: string; language: string }) => void) | null = null
    const engine: ChatEngine = {
      respond(req) {
        if (req.text === 'slow') {
          return new Promise((r) => {
            resolvePending = r
          })
        }
        if (req.text === 'boom') {
          return Promise.reject(new Error('fail'))
        }
        return Promise.resolve({ text: 'হ্যালো বাংলা', language: 'bn' })
      },
    }

    const el = document.createElement('div')
    document.body.appendChild(el)

    const inst = initChat({
      container: el,
      shadowDom: false,
      engine,
      languages: ['bn'],
      features: { languageSelect: false },
    })

    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})
    inst.open()
    act(() => vi.advanceTimersByTime(650))

    // Attach file -> FileReader.onerror branch
    const fileInput = screen.getByLabelText('Attach files') as HTMLInputElement
    fireEvent.change(fileInput, {
      target: { files: [new File(['x'], 'bad.bin', { type: 'application/octet-stream' })] },
    })
    await waitFor(() => expect(screen.getByText('bad.bin')).toBeInTheDocument())

    // Trigger slow request then send while isTyping is true
    act(() => {
      inst.send('slow')
    })
    act(() => {
      inst.send('ignored-while-typing')
    })
    await act(async () => {
      resolvePending?.({ text: 'হ্যালো বাংলা', language: 'bn' })
    })

    // Voice welcome onend + Voice error path via SpeechRecognition
    fireEvent.click(screen.getByLabelText('Voice input'))
    fireEvent.click(screen.getByLabelText('Stop recording and send'))
    fireEvent.click(screen.getByLabelText('Start recording'))

    act(() => {
      activeRec?.onresult?.({ results: [[{ transcript: 'boom' }]] })
      vi.advanceTimersByTime(1300)
    })
    await waitFor(() => expect(screen.getByText(/temporarily unavailable/i)).toBeInTheDocument())

    inst.destroy()
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition
  })

  it('covers streaming voice reply, Gemini fallback sources, and OpenAI stream sources', async () => {
    vi.stubGlobal('speechSynthesis', {
      speaking: false,
      cancel: vi.fn(),
      getVoices: vi.fn(() => []),
      speak: vi.fn((u) => {
        u.onstart?.()
        u.onend?.()
      }),
    })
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

    let streamRec: {
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
    } | null = null
    const setStreamRec = (r: typeof streamRec) => {
      streamRec = r
    }
    class StreamMockRec {
      lang = ''
      interimResults = true
      continuous = true
      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null = null
      onend = null
      onerror = null
      start = vi.fn(() => {
        setStreamRec(this)
      })
      stop = vi.fn()
      abort = vi.fn()
    }
    ;(window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition = StreamMockRec

    const el = document.createElement('div')
    document.body.appendChild(el)
    const inst = initChat({
      container: el,
      shadowDom: false,
      languages: ['en'],
      features: { languageSelect: false },
      engine: {
        async respond() {
          return { text: 'x', language: 'en' }
        },
        async *respondStream() {
          yield { textDelta: 'Voice stream', done: true }
        },
      },
    })
    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})
    inst.open()
    act(() => vi.advanceTimersByTime(650))
    fireEvent.click(screen.getByLabelText('Voice input'))
    act(() => {
      streamRec?.onresult?.({ results: [[{ transcript: 'hi stream' }]] })
      vi.advanceTimersByTime(1300)
    })
    await waitFor(() => expect(screen.getByText('Voice stream')).toBeInTheDocument())
    inst.destroy()
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition

    // Gemini fallback with context chunks & OpenAI stream [DONE] with context chunks
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    const { GeminiEngine } = await import('../services/chat/engine/GeminiEngine')
    const { OpenAICompatibleEngine } = await import('../services/chat/engine/OpenAICompatibleEngine')

    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{ text: 'Grounded' }] } }] }),
      })
    const g = new GeminiEngine({ apiKey: 'k' })
    const gRes = await g.respond({
      text: 'hi',
      hasAttachments: false,
      attachmentNames: [],
      context: { chunks: [{ title: 'Doc', body: 'Body', sourceUrl: 'https://a.com' }] },
    })
    expect(gRes.sources).toHaveLength(1)

    const enc = new TextEncoder()
    fetchMock.mockResolvedValueOnce({
      ok: true,
      body: new ReadableStream({
        start(c) {
          c.enqueue(enc.encode('data: [DONE]\n'))
          c.close()
        },
      }),
    })
    const o = new OpenAICompatibleEngine({ apiKey: 'k' })
    const oChunks = []
    for await (const ch of o.respondStream({
      text: 'hi',
      hasAttachments: false,
      attachmentNames: [],
      context: { chunks: [{ title: 'Doc', body: 'Body', sourceUrl: 'https://a.com' }] },
    })) {
      oChunks.push(ch)
    }
    expect(oChunks[0].sources).toHaveLength(1)
  })
})
