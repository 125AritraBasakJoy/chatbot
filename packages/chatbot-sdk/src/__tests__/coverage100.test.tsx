import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { initChat } from '../init'
import { createChatService } from '../services/chat/ChatService'
import { ApiEngine } from '../services/chat/engine/ApiEngine'
import { GeminiEngine } from '../services/chat/engine/GeminiEngine'
import { OpenAICompatibleEngine } from '../services/chat/engine/OpenAICompatibleEngine'
import { MockEngine } from '../services/chat/engine/MockEngine'
import { clearChatState, loadChatState } from '../services/storage/persistence'
import LanguageSelect from '../components/chatbot/LanguageSelect'
import { ChatContext } from '../context'
import { resolveConfig } from '../config'
import type { UseChat } from '../hooks/useChat'
import type { ChatEngine } from '../services/chat/types'

describe('100% branch and line coverage suite', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('covers initChat pre-mount api stubs, double destroy, and demo mode header', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)

    const instance = initChat({
      container: el,
      shadowDom: false,
      engineMode: 'mock',
      position: 'bottom-left',
      languages: ['en'],
      features: { languageSelect: false },
    })

    // Call before React commits useEffect -> exercises initial no-op stubs
    instance.open()
    instance.close()
    instance.send('noop')
    instance.clearHistory()
    instance.stop()

    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})

    // Open and toggle closed via FAB
    fireEvent.click(screen.getByLabelText('Open chat'))
    act(() => vi.advanceTimersByTime(650))
    expect(screen.getByText('Demo')).toBeInTheDocument()

    // Calling open() when already open is a no-op
    instance.open()

    // Click attach button
    fireEvent.click(screen.getByLabelText('Attach file'))

    // Close via FAB toggle
    fireEvent.click(screen.getAllByLabelText('Close chat')[1])
    act(() => vi.advanceTimersByTime(450))

    // Double destroy + StrictMode re-init before microtask
    const inst2 = initChat({ container: el, shadowDom: false })
    inst2.destroy()
    initChat({ container: el, shadowDom: false }) // flips alive back to true before microtask!
    await Promise.resolve()

    instance.destroy()
    instance.destroy()
    act(() => vi.advanceTimersByTime(10))
  })

  it('covers ChatInput, MessageBubble, useChat, and ChatService remaining branches', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)

    // Empty stream engine
    const emptyStreamEngine: ChatEngine = {
      async respond() {
        return { text: 'ok', language: 'en' }
      },
      async *respondStream() {
        // yields nothing
      },
    }

    const inst = initChat({
      container: el,
      shadowDom: false,
      engine: emptyStreamEngine,
      languages: ['es'],
      features: { languageSelect: false },
      branding: {
        name: 'ESBot',
        placeholders: {},
        quickReplies: {},
        greeting: {},
      },
    })

    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})
    inst.open()
    act(() => vi.advanceTimersByTime(650))

    // Non-Enter keydown & empty send
    const input = screen.getByPlaceholderText('Type your message...')
    fireEvent.keyDown(input, { key: 'a' })
    fireEvent.keyDown(input, { key: 'Enter' })

    // Empty file change
    const fileInput = screen.getByLabelText('Attach files') as HTMLInputElement
    fireEvent.change(fileInput, { target: { files: [] } })

    // Send with empty stream
    await act(async () => {
      inst.send('hello')
    })

    // ChatService openai with neither apiKey nor baseUrl
    const svc = createChatService({ engineMode: 'openai' })
    expect(svc.isLive).toBe(false)

    // ApiEngine object config without headers, non-Error throw, and stream with no body
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    fetchMock.mockRejectedValueOnce('string-err')
    const api = new ApiEngine({ endpoint: '/api' })
    await expect(
      api.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('Chat API request failed')

    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'text/event-stream' }),
      body: null,
      json: async () => ({ text: 'fallback', language: 'en' }),
    })
    const chunks = []
    for await (const c of api.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      chunks.push(c)
    }
    expect(chunks[chunks.length - 1]?.done).toBe(true)

    // GeminiEngine part without text
    const gemini = new GeminiEngine({ apiKey: 'k' })
    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ candidates: [{ content: { parts: [{}] } }] }),
      })
    await expect(
      gemini.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('empty response')

    // OpenAICompatibleEngine SSE chunk with empty delta
    const enc = new TextEncoder()
    fetchMock.mockResolvedValueOnce({
      ok: true,
      body: new ReadableStream({
        start(c) {
          c.enqueue(enc.encode('data: {"choices":[{"delta":{}}]}\n'))
          c.enqueue(enc.encode('data: [DONE]\n'))
          c.close()
        },
      }),
    })
    const oai = new OpenAICompatibleEngine({ apiKey: 'k' })
    const oaiRes = []
    for await (const c of oai.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      oaiRes.push(c)
    }
    expect(oaiRes[oaiRes.length - 1]?.done).toBe(true)

    inst.destroy()
  })

  it('covers LanguageSelect null guard and MessageBubble external action click', async () => {
    const el = document.createElement('div')
    document.body.appendChild(el)
    const cfg = resolveConfig({ container: el, features: { languageSelect: false } })
    const fakeChat = { language: 'en' } as unknown as UseChat
    const { container } = render(
      <ChatContext.Provider value={cfg}>
        <LanguageSelect chat={fakeChat} />
      </ChatContext.Provider>,
    )
    expect(container.innerHTML).toBe('')

    const onActionClick = vi.fn()
    const inst = initChat({
      container: el,
      shadowDom: false,
      languages: ['en'],
      features: { languageSelect: false },
      onActionClick,
      engine: {
        async respond() {
          return {
            text: 'Check link',
            language: 'en',
            actions: [{ id: 'ext', label: 'Visit Store', kind: 'external', url: '#store' }],
          }
        },
      },
    })
    await waitFor(() => expect(screen.getByLabelText('Open chat')).toBeInTheDocument())
    await act(async () => {})
    inst.open()
    act(() => vi.advanceTimersByTime(650))
    await act(async () => {
      inst.send('go')
    })
    await waitFor(() => expect(screen.getByText('Visit Store')).toBeInTheDocument())
    fireEvent.click(screen.getByText('Visit Store'))
    expect(onActionClick).toHaveBeenCalled()
    inst.destroy()
  })

  it('covers remaining engine and persistence edge branches', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)

    // GeminiEngine: data.error.message, empty text, network error
    const gemini = new GeminiEngine({ apiKey: 'k' })
    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ error: { message: 'Quota' } }) })
    await expect(
      gemini.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('Gemini API error: Quota')

    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ candidates: [] }) })
    await expect(
      gemini.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('empty response')

    fetchMock
      .mockResolvedValueOnce({ ok: false })
      .mockRejectedValueOnce(new Error('offline'))
    await expect(
      gemini.respond({ text: 'hi', hasAttachments: false, attachmentNames: [] }),
    ).rejects.toThrow('Network error')

    // ApiEngine & OpenAICompatibleEngine streams ending without [DONE]
    const enc = new TextEncoder()
    const streamWithoutDone = () =>
      new ReadableStream<Uint8Array>({
        start(c) {
          c.enqueue(enc.encode('ignore-non-data\n'))
          c.close()
        },
      })

    fetchMock.mockResolvedValueOnce({
      ok: true,
      headers: new Headers({ 'content-type': 'text/event-stream' }),
      body: streamWithoutDone(),
    })
    const api = new ApiEngine('/api')
    const apiChunks = []
    for await (const c of api.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      apiChunks.push(c)
    }
    expect(apiChunks[apiChunks.length - 1]?.done).toBe(true)

    fetchMock.mockResolvedValueOnce({ ok: true, body: streamWithoutDone() })
    const oai = new OpenAICompatibleEngine({ apiKey: 'k' })
    const oaiChunks = []
    for await (const c of oai.respondStream({ text: 'hi', hasAttachments: false, attachmentNames: [] })) {
      oaiChunks.push(c)
    }
    expect(oaiChunks[oaiChunks.length - 1]?.done).toBe(true)

    // MockEngine empty fallback
    const mock = new MockEngine({ fallbackReplies: { en: [] } })
    expect((await mock.respond({ text: 'zzz', hasAttachments: false, attachmentNames: [] })).text).toBe('')

    // ChatService openai respondStream
    const svc = createChatService({ engineMode: 'openai', baseUrl: 'http://localhost:11434/v1' })
    expect(svc.isLive).toBe(true)
    expect(svc.respondStream).toBeDefined()

    // Persistence when window is undefined
    const origWindow = globalThis.window
    vi.stubGlobal('window', undefined)
    expect(loadChatState({ enabled: true })).toBeNull()
    clearChatState({ enabled: true })
    vi.stubGlobal('window', origWindow)
  })
})
